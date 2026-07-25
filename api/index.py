import os
import uuid
import secrets
from datetime import datetime, timedelta
from functools import wraps

from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager, create_access_token, create_refresh_token, jwt_required, get_jwt_identity
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import func
from supabase import create_client
import requests as http_requests

app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", secrets.token_hex(32))
app.config["JWT_SECRET_KEY"] = os.environ.get("SECRET_KEY", secrets.token_hex(32))
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(hours=24)
app.config["JWT_REFRESH_TOKEN_EXPIRES"] = timedelta(days=30)
app.config["SQLALCHEMY_DATABASE_URI"] = os.environ.get("DATABASE_URL")
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

CORS(app, resources={r"/api/*": {"origins": os.environ.get("FRONTEND_URL", "*")}})
jwt = JWTManager(app)
db = SQLAlchemy(app)

SUPABASE_URL = os.environ.get("SUPABASE_URL", "")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY", "")
PAYSTACK_SECRET = os.environ.get("PAYSTACK_SECRET_KEY", "")
PAYSTACK_PUBLIC = os.environ.get("PAYSTACK_PUBLIC_KEY", "")


def get_sb():
    return create_client(SUPABASE_URL, SUPABASE_KEY)


# ─────────────────────────────────────────────
#  MODELS
# ─────────────────────────────────────────────

class Store(db.Model):
    __tablename__ = "stores"
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    owner_id = db.Column(db.String(36), nullable=False, index=True)
    name = db.Column(db.String(255), nullable=False)
    slug = db.Column(db.String(100), unique=True, nullable=False, index=True)
    description = db.Column(db.Text)
    logo_url = db.Column(db.Text)
    favicon_url = db.Column(db.Text)
    theme = db.Column(db.JSON, default={"primaryColor": "#6366f1", "font": "Inter"})
    plan = db.Column(db.String(20), default="free")
    status = db.Column(db.String(20), default="active")
    settings = db.Column(db.JSON, default=dict)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    PLAN_LIMITS = {
        "free": {"products": 25, "coupons": 3, "fee_pct": 5.0},
        "starter": {"products": 100, "coupons": 20, "fee_pct": 3.0},
        "growth": {"products": 500, "coupons": -1, "fee_pct": 1.5},
        "enterprise": {"products": -1, "coupons": -1, "fee_pct": 0.0},
    }

    def to_dict(self, include_settings=False):
        d = {
            "id": self.id, "owner_id": self.owner_id, "name": self.name,
            "slug": self.slug, "description": self.description,
            "logo_url": self.logo_url, "favicon_url": self.favicon_url,
            "theme": self.theme, "plan": self.plan, "status": self.status,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
        if include_settings:
            d["settings"] = self.settings
        return d

    def can_add_product(self):
        limit = self.PLAN_LIMITS.get(self.plan, self.PLAN_LIMITS["free"])["products"]
        return True if limit == -1 else StoreProduct.query.filter_by(store_id=self.id).count() < limit

    def can_add_coupon(self):
        limit = self.PLAN_LIMITS.get(self.plan, self.PLAN_LIMITS["free"])["coupons"]
        return True if limit == -1 else StoreCoupon.query.filter_by(store_id=self.id, active=True).count() < limit


class StoreProduct(db.Model):
    __tablename__ = "store_products"
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    store_id = db.Column(db.String(36), db.ForeignKey("stores.id", ondelete="CASCADE"), nullable=False, index=True)
    name = db.Column(db.String(255), nullable=False)
    slug = db.Column(db.String(255))
    description = db.Column(db.Text)
    price = db.Column(db.Numeric(10, 2), nullable=False)
    compare_price = db.Column(db.Numeric(10, 2))
    image_url = db.Column(db.Text)
    images = db.Column(db.JSON, default=list)
    category = db.Column(db.String(100), default="General")
    stock = db.Column(db.Integer, default=10)
    rating_avg = db.Column(db.Numeric(3, 2), default=0)
    rating_count = db.Column(db.Integer, default=0)
    featured = db.Column(db.Boolean, default=False)
    status = db.Column(db.String(20), default="active")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id, "store_id": self.store_id, "name": self.name,
            "slug": self.slug, "description": self.description,
            "price": float(self.price) if self.price else 0,
            "compare_price": float(self.compare_price) if self.compare_price else None,
            "image_url": self.image_url, "images": self.images or [],
            "category": self.category, "stock": self.stock,
            "rating_avg": float(self.rating_avg) if self.rating_avg else 0,
            "rating_count": self.rating_count or 0,
            "featured": self.featured, "status": self.status,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class StoreOrder(db.Model):
    __tablename__ = "store_orders"
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    store_id = db.Column(db.String(36), db.ForeignKey("stores.id", ondelete="CASCADE"), nullable=False, index=True)
    order_number = db.Column(db.Integer, nullable=False)
    customer_email = db.Column(db.String(255), nullable=False)
    customer_name = db.Column(db.String(255))
    customer_phone = db.Column(db.String(50))
    items = db.Column(db.JSON, nullable=False, default=list)
    subtotal = db.Column(db.Numeric(10, 2), nullable=False)
    discount = db.Column(db.Numeric(10, 2), default=0)
    shipping = db.Column(db.Numeric(10, 2), default=0)
    total = db.Column(db.Numeric(10, 2), nullable=False)
    coupon_code = db.Column(db.String(50))
    status = db.Column(db.String(20), default="pending", index=True)
    shipping_address = db.Column(db.JSON)
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id, "store_id": self.store_id,
            "order_number": self.order_number,
            "customer_email": self.customer_email,
            "customer_name": self.customer_name,
            "customer_phone": self.customer_phone,
            "items": self.items or [],
            "subtotal": float(self.subtotal) if self.subtotal else 0,
            "discount": float(self.discount) if self.discount else 0,
            "shipping": float(self.shipping) if self.shipping else 0,
            "total": float(self.total) if self.total else 0,
            "coupon_code": self.coupon_code, "status": self.status,
            "shipping_address": self.shipping_address,
            "notes": self.notes,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class StoreCustomer(db.Model):
    __tablename__ = "store_customers"
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    store_id = db.Column(db.String(36), db.ForeignKey("stores.id", ondelete="CASCADE"), nullable=False, index=True)
    email = db.Column(db.String(255), nullable=False)
    name = db.Column(db.String(255))
    phone = db.Column(db.String(50))
    total_orders = db.Column(db.Integer, default=0)
    total_spent = db.Column(db.Numeric(10, 2), default=0)
    last_order_at = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    __table_args__ = (db.UniqueConstraint("store_id", "email", name="uq_store_customer_email"),)

    def to_dict(self):
        return {
            "id": self.id, "store_id": self.store_id,
            "email": self.email, "name": self.name, "phone": self.phone,
            "total_orders": self.total_orders,
            "total_spent": float(self.total_spent) if self.total_spent else 0,
            "last_order_at": self.last_order_at.isoformat() if self.last_order_at else None,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class StoreCoupon(db.Model):
    __tablename__ = "store_coupons"
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    store_id = db.Column(db.String(36), db.ForeignKey("stores.id", ondelete="CASCADE"), nullable=False, index=True)
    code = db.Column(db.String(50), nullable=False)
    description = db.Column(db.Text)
    discount_type = db.Column(db.String(20), nullable=False)
    discount_value = db.Column(db.Numeric(10, 2), nullable=False)
    min_order = db.Column(db.Numeric(10, 2), default=0)
    max_uses = db.Column(db.Integer)
    used_count = db.Column(db.Integer, default=0)
    active = db.Column(db.Boolean, default=True)
    expires_at = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    __table_args__ = (db.UniqueConstraint("store_id", "code", name="uq_store_coupon_code"),)

    def to_dict(self):
        return {
            "id": self.id, "store_id": self.store_id, "code": self.code,
            "description": self.description,
            "discount_type": self.discount_type,
            "discount_value": float(self.discount_value),
            "min_order": float(self.min_order) if self.min_order else 0,
            "max_uses": self.max_uses, "used_count": self.used_count,
            "active": self.active,
            "expires_at": self.expires_at.isoformat() if self.expires_at else None,
        }

    def is_valid(self, cart_total=0):
        if not self.active:
            return False, "Coupon is inactive"
        if self.expires_at and self.expires_at < datetime.utcnow():
            return False, "Coupon has expired"
        if self.max_uses and self.used_count >= self.max_uses:
            return False, "Coupon fully redeemed"
        if cart_total < float(self.min_order):
            return False, f"Minimum order: ${self.min_order}"
        return True, None


class StoreReview(db.Model):
    __tablename__ = "store_reviews"
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    store_id = db.Column(db.String(36), db.ForeignKey("stores.id", ondelete="CASCADE"), nullable=False, index=True)
    product_id = db.Column(db.String(36), db.ForeignKey("store_products.id", ondelete="CASCADE"), nullable=False, index=True)
    customer_email = db.Column(db.String(255))
    customer_name = db.Column(db.String(255))
    rating = db.Column(db.Integer, nullable=False)
    title = db.Column(db.String(255))
    comment = db.Column(db.Text)
    helpful_count = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id, "store_id": self.store_id,
            "product_id": self.product_id,
            "customer_email": self.customer_email,
            "customer_name": self.customer_name,
            "rating": self.rating, "title": self.title,
            "comment": self.comment, "helpful_count": self.helpful_count,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Subscription(db.Model):
    __tablename__ = "subscriptions"
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    store_id = db.Column(db.String(36), db.ForeignKey("stores.id", ondelete="CASCADE"), nullable=False, unique=True)
    plan = db.Column(db.String(20), nullable=False)
    amount = db.Column(db.Numeric(10, 2), nullable=False)
    currency = db.Column(db.String(10), default="NGN")
    status = db.Column(db.String(20), default="active")
    current_period_start = db.Column(db.DateTime)
    current_period_end = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id, "store_id": self.store_id,
            "plan": self.plan, "amount": float(self.amount),
            "currency": self.currency, "status": self.status,
            "current_period_start": self.current_period_start.isoformat() if self.current_period_start else None,
            "current_period_end": self.current_period_end.isoformat() if self.current_period_end else None,
        }


# ─────────────────────────────────────────────
#  HELPERS
# ─────────────────────────────────────────────

def make_slug(name):
    import re
    slug = name.lower().strip()
    slug = re.sub(r"[^a-z0-9\s-]", "", slug)
    slug = re.sub(r"[\s]+", "-", slug)
    return f"{slug}-{secrets.token_hex(3)}"


def require_store(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        verify_jwt_in_request()
        user_id = get_jwt_identity()
        store = Store.query.filter_by(owner_id=user_id).first()
        if not store:
            return jsonify({"error": "No store found. Create one first."}), 404
        request._store = store
        return f(*args, **kwargs)
    return decorated


def verify_jwt_in_request():
    from flask_jwt_extended import verify_jwt_in_request as _verify
    _verify()


PLANS = {
    "free": {"amount": 0, "name": "Free"},
    "starter": {"amount": 1900, "name": "Starter"},
    "growth": {"amount": 4900, "name": "Growth"},
    "enterprise": {"amount": 9900, "name": "Enterprise"},
}


# ─────────────────────────────────────────────
#  AUTH ROUTES
# ─────────────────────────────────────────────

@app.route("/api/auth/signup", methods=["POST"])
def auth_signup():
    data = request.json
    email = data.get("email", "").strip()
    password = data.get("password", "")
    name = data.get("name", "")
    if not email or not password:
        return jsonify({"error": "Email and password required"}), 400
    sb = get_sb()
    result = sb.auth.sign_up({"email": email, "password": password, "options": {"data": {"full_name": name}}})
    if not result.user:
        return jsonify({"error": "Signup failed"}), 400
    token = create_access_token(identity=result.user.id)
    return jsonify({"user": {"id": result.user.id, "email": result.user.email, "name": name}, "access_token": token}), 201


@app.route("/api/auth/login", methods=["POST"])
def auth_login():
    data = request.json
    email = data.get("email", "").strip()
    password = data.get("password", "")
    if not email or not password:
        return jsonify({"error": "Email and password required"}), 400
    sb = get_sb()
    result = sb.auth.sign_in_with_password({"email": email, "password": password})
    if not result.user:
        return jsonify({"error": "Invalid credentials"}), 401
    token = create_access_token(identity=result.user.id)
    store = Store.query.filter_by(owner_id=result.user.id).first()
    return jsonify({
        "user": {"id": result.user.id, "email": result.user.email, "name": result.user.user_metadata.get("full_name", "")},
        "store": store.to_dict() if store else None,
        "access_token": token,
    })


@app.route("/api/auth/me", methods=["GET"])
@jwt_required()
def auth_me():
    user_id = get_jwt_identity()
    store = Store.query.filter_by(owner_id=user_id).first()
    return jsonify({"id": user_id, "store": store.to_dict() if store else None})


# ─────────────────────────────────────────────
#  STORE ROUTES
# ─────────────────────────────────────────────

@app.route("/api/stores", methods=["POST"])
@jwt_required()
def create_store():
    user_id = get_jwt_identity()
    existing = Store.query.filter_by(owner_id=user_id).first()
    if existing:
        return jsonify({"error": "You already have a store", "store": existing.to_dict()}), 409
    data = request.json
    name = data.get("name", "").strip()
    if not name:
        return jsonify({"error": "Store name required"}), 400
    slug = data.get("slug", "").strip() or make_slug(name)
    while Store.query.filter_by(slug=slug).first():
        slug = make_slug(name)
    store = Store(owner_id=user_id, name=name, slug=slug, description=data.get("description", ""), theme=data.get("theme", {}))
    db.session.add(store)
    db.session.commit()
    return jsonify(store.to_dict()), 201


@app.route("/api/stores/mine", methods=["GET"])
@jwt_required()
def my_store():
    user_id = get_jwt_identity()
    store = Store.query.filter_by(owner_id=user_id).first()
    if not store:
        return jsonify({"error": "No store found"}), 404
    return jsonify(store.to_dict(include_settings=True))


@app.route("/api/stores/mine", methods=["PUT"])
@jwt_required()
def update_my_store():
    user_id = get_jwt_identity()
    store = Store.query.filter_by(owner_id=user_id).first()
    if not store:
        return jsonify({"error": "No store found"}), 404
    data = request.json
    for field in ["name", "description", "logo_url", "favicon_url"]:
        if field in data:
            setattr(store, field, data[field])
    if "theme" in data:
        store.theme = {**(store.theme or {}), **data["theme"]}
    if "settings" in data:
        store.settings = {**(store.settings or {}), **data["settings"]}
    db.session.commit()
    return jsonify(store.to_dict(include_settings=True))


@app.route("/api/stores/by-slug/<slug>", methods=["GET"])
def get_store_by_slug(slug):
    store = Store.query.filter_by(slug=slug, status="active").first()
    if not store:
        return jsonify({"error": "Store not found"}), 404
    return jsonify(store.to_dict())


# ─────────────────────────────────────────────
#  PRODUCT ROUTES
# ─────────────────────────────────────────────

@app.route("/api/products", methods=["GET"])
@jwt_required()
def list_products():
    user_id = get_jwt_identity()
    store = Store.query.filter_by(owner_id=user_id).first()
    if not store:
        return jsonify({"error": "No store"}), 404
    page = request.args.get("page", 1, type=int)
    per_page = request.args.get("per_page", 20, type=int)
    search = request.args.get("search", "")
    category = request.args.get("category", "")
    query = StoreProduct.query.filter_by(store_id=store.id)
    if search:
        query = query.filter(StoreProduct.name.ilike(f"%{search}%"))
    if category:
        query = query.filter_by(category=category)
    query = query.order_by(StoreProduct.created_at.desc())
    pagination = query.paginate(page=page, per_page=per_page, error_out=False)
    return jsonify({"products": [p.to_dict() for p in pagination.items], "total": pagination.total, "pages": pagination.pages})


@app.route("/api/products", methods=["POST"])
@jwt_required()
def create_product():
    user_id = get_jwt_identity()
    store = Store.query.filter_by(owner_id=user_id).first()
    if not store:
        return jsonify({"error": "No store"}), 404
    if not store.can_add_product():
        return jsonify({"error": "Product limit reached. Upgrade your plan."}), 403
    data = request.json
    product = StoreProduct(
        store_id=store.id, name=data.get("name", "").strip(),
        description=data.get("description", ""), price=data.get("price", 0),
        compare_price=data.get("compare_price"), image_url=data.get("image_url", ""),
        images=data.get("images", []), category=data.get("category", "General"),
        stock=data.get("stock", 10), featured=data.get("featured", False),
        status=data.get("status", "active"),
    )
    db.session.add(product)
    db.session.commit()
    return jsonify(product.to_dict()), 201


@app.route("/api/products/<product_id>", methods=["GET"])
def get_product(product_id):
    product = StoreProduct.query.get(product_id)
    if not product:
        return jsonify({"error": "Not found"}), 404
    return jsonify(product.to_dict())


@app.route("/api/products/<product_id>", methods=["PUT"])
@jwt_required()
def update_product(product_id):
    user_id = get_jwt_identity()
    store = Store.query.filter_by(owner_id=user_id).first()
    product = StoreProduct.query.filter_by(id=product_id, store_id=store.id).first() if store else None
    if not product:
        return jsonify({"error": "Not found"}), 404
    data = request.json
    for field in ["name", "description", "price", "compare_price", "image_url", "images", "category", "stock", "featured", "status"]:
        if field in data:
            setattr(product, field, data[field])
    db.session.commit()
    return jsonify(product.to_dict())


@app.route("/api/products/<product_id>", methods=["DELETE"])
@jwt_required()
def delete_product(product_id):
    user_id = get_jwt_identity()
    store = Store.query.filter_by(owner_id=user_id).first()
    product = StoreProduct.query.filter_by(id=product_id, store_id=store.id).first() if store else None
    if not product:
        return jsonify({"error": "Not found"}), 404
    db.session.delete(product)
    db.session.commit()
    return jsonify({"success": True})


@app.route("/api/products/<product_id>/reviews", methods=["GET"])
def get_reviews(product_id):
    reviews = StoreReview.query.filter_by(product_id=product_id).order_by(StoreReview.created_at.desc()).all()
    return jsonify([r.to_dict() for r in reviews])


@app.route("/api/products/<product_id>/reviews", methods=["POST"])
@jwt_required()
def create_review(product_id):
    product = StoreProduct.query.get(product_id)
    if not product:
        return jsonify({"error": "Not found"}), 404
    data = request.json
    review = StoreReview(
        store_id=product.store_id, product_id=product_id,
        customer_email=data.get("email", ""), customer_name=data.get("name", ""),
        rating=data.get("rating", 5), title=data.get("title", ""),
        comment=data.get("comment", ""),
    )
    db.session.add(review)
    all_reviews = StoreReview.query.filter_by(product_id=product_id).all()
    total = sum(r.rating for r in all_reviews) + review.rating
    count = len(all_reviews) + 1
    product.rating_avg = round(total / count, 2)
    product.rating_count = count
    db.session.commit()
    return jsonify(review.to_dict()), 201


# ─────────────────────────────────────────────
#  ORDER ROUTES
# ─────────────────────────────────────────────

@app.route("/api/orders", methods=["GET"])
@jwt_required()
def list_orders():
    user_id = get_jwt_identity()
    store = Store.query.filter_by(owner_id=user_id).first()
    if not store:
        return jsonify({"error": "No store"}), 404
    page = request.args.get("page", 1, type=int)
    status = request.args.get("status", "")
    query = StoreOrder.query.filter_by(store_id=store.id)
    if status:
        query = query.filter_by(status=status)
    query = query.order_by(StoreOrder.created_at.desc())
    pagination = query.paginate(page=page, per_page=20, error_out=False)
    return jsonify({"orders": [o.to_dict() for o in pagination.items], "total": pagination.total})


@app.route("/api/orders/<order_id>", methods=["PUT"])
@jwt_required()
def update_order(order_id):
    user_id = get_jwt_identity()
    store = Store.query.filter_by(owner_id=user_id).first()
    order = StoreOrder.query.filter_by(id=order_id, store_id=store.id).first() if store else None
    if not order:
        return jsonify({"error": "Not found"}), 404
    data = request.json
    if "status" in data:
        order.status = data["status"]
    if "notes" in data:
        order.notes = data["notes"]
    db.session.commit()
    return jsonify(order.to_dict())


@app.route("/api/orders/public/create", methods=["POST"])
def create_public_order():
    data = request.json
    store_id = data.get("store_id")
    if not store_id:
        return jsonify({"error": "store_id required"}), 400
    store = Store.query.get(store_id)
    if not store or store.status != "active":
        return jsonify({"error": "Store not found"}), 404
    items = data.get("items", [])
    if not items:
        return jsonify({"error": "No items"}), 400
    subtotal = sum(item.get("price", 0) * item.get("quantity", 1) for item in items)
    discount = 0
    coupon_code = data.get("coupon_code")
    if coupon_code:
        coupon = StoreCoupon.query.filter_by(store_id=store_id, code=coupon_code.upper()).first()
        if coupon:
            valid, _ = coupon.is_valid(subtotal)
            if valid:
                discount = subtotal * (float(coupon.discount_value) / 100) if coupon.discount_type == "percentage" else min(float(coupon.discount_value), subtotal)
                coupon.used_count += 1
    shipping = 0 if subtotal > 50 else 9.99
    total = round(subtotal - discount + shipping, 2)
    last_order = StoreOrder.query.filter_by(store_id=store_id).order_by(StoreOrder.order_number.desc()).first()
    order_number = (last_order.order_number + 1) if last_order else 1
    order = StoreOrder(
        store_id=store_id, order_number=order_number,
        customer_email=data.get("email", ""), customer_name=data.get("name", ""),
        customer_phone=data.get("phone", ""), items=items,
        subtotal=subtotal, discount=discount, shipping=shipping,
        total=total, coupon_code=coupon_code,
        shipping_address=data.get("shipping_address"), status="pending",
    )
    db.session.add(order)
    customer = StoreCustomer.query.filter_by(store_id=store_id, email=data.get("email", "")).first()
    if customer:
        customer.total_orders += 1
        customer.total_spent = float(customer.total_spent or 0) + total
        customer.last_order_at = datetime.utcnow()
    else:
        db.session.add(StoreCustomer(
            store_id=store_id, email=data.get("email", ""),
            name=data.get("name", ""), phone=data.get("phone", ""),
            total_orders=1, total_spent=total,
        ))
    for item in items:
        product = StoreProduct.query.get(item.get("product_id"))
        if product:
            product.stock = max(0, product.stock - item.get("quantity", 1))
    db.session.commit()
    return jsonify(order.to_dict()), 201


# ─────────────────────────────────────────────
#  COUPON ROUTES
# ─────────────────────────────────────────────

@app.route("/api/coupons", methods=["GET"])
@jwt_required()
def list_coupons():
    user_id = get_jwt_identity()
    store = Store.query.filter_by(owner_id=user_id).first()
    if not store:
        return jsonify({"error": "No store"}), 404
    coupons = StoreCoupon.query.filter_by(store_id=store.id).order_by(StoreCoupon.created_at.desc()).all()
    return jsonify([c.to_dict() for c in coupons])


@app.route("/api/coupons", methods=["POST"])
@jwt_required()
def create_coupon():
    user_id = get_jwt_identity()
    store = Store.query.filter_by(owner_id=user_id).first()
    if not store:
        return jsonify({"error": "No store"}), 404
    if not store.can_add_coupon():
        return jsonify({"error": "Coupon limit reached. Upgrade your plan."}), 403
    data = request.json
    code = data.get("code", "").strip().upper()
    if not code:
        return jsonify({"error": "Coupon code required"}), 400
    if StoreCoupon.query.filter_by(store_id=store.id, code=code).first():
        return jsonify({"error": "Code already exists"}), 409
    coupon = StoreCoupon(
        store_id=store.id, code=code, description=data.get("description", ""),
        discount_type=data.get("discount_type", "percentage"),
        discount_value=data.get("discount_value", 0),
        min_order=data.get("min_order", 0),
        max_uses=data.get("max_uses"),
    )
    db.session.add(coupon)
    db.session.commit()
    return jsonify(coupon.to_dict()), 201


@app.route("/api/coupons/<coupon_id>", methods=["DELETE"])
@jwt_required()
def delete_coupon(coupon_id):
    user_id = get_jwt_identity()
    store = Store.query.filter_by(owner_id=user_id).first()
    coupon = StoreCoupon.query.filter_by(id=coupon_id, store_id=store.id).first() if store else None
    if not coupon:
        return jsonify({"error": "Not found"}), 404
    db.session.delete(coupon)
    db.session.commit()
    return jsonify({"success": True})


# ─────────────────────────────────────────────
#  CUSTOMER ROUTES
# ─────────────────────────────────────────────

@app.route("/api/customers", methods=["GET"])
@jwt_required()
def list_customers():
    user_id = get_jwt_identity()
    store = Store.query.filter_by(owner_id=user_id).first()
    if not store:
        return jsonify({"error": "No store"}), 404
    customers = StoreCustomer.query.filter_by(store_id=store.id).order_by(StoreCustomer.created_at.desc()).all()
    return jsonify({"customers": [c.to_dict() for c in customers], "total": len(customers)})


# ─────────────────────────────────────────────
#  ANALYTICS ROUTES
# ─────────────────────────────────────────────

@app.route("/api/analytics/overview", methods=["GET"])
@jwt_required()
def analytics_overview():
    user_id = get_jwt_identity()
    store = Store.query.filter_by(owner_id=user_id).first()
    if not store:
        return jsonify({"error": "No store"}), 404
    total_products = StoreProduct.query.filter_by(store_id=store.id).count()
    total_orders = StoreOrder.query.filter_by(store_id=store.id).count()
    total_customers = StoreCustomer.query.filter_by(store_id=store.id).count()
    revenue = db.session.query(func.coalesce(func.sum(StoreOrder.total), 0)).filter_by(store_id=store.id).scalar()
    pending = db.session.query(func.coalesce(func.sum(StoreOrder.total), 0)).filter(StoreOrder.store_id == store.id, StoreOrder.status.in_(["pending", "processing"])).scalar()
    delivered = db.session.query(func.coalesce(func.sum(StoreOrder.total), 0)).filter(StoreOrder.store_id == store.id, StoreOrder.status == "delivered").scalar()
    return jsonify({
        "total_products": total_products, "total_orders": total_orders,
        "total_customers": total_customers, "total_revenue": float(revenue),
        "pending_revenue": float(pending), "delivered_revenue": float(delivered),
    })


@app.route("/api/analytics/revenue-by-status", methods=["GET"])
@jwt_required()
def revenue_by_status():
    user_id = get_jwt_identity()
    store = Store.query.filter_by(owner_id=user_id).first()
    if not store:
        return jsonify([])
    results = db.session.query(StoreOrder.status, func.coalesce(func.sum(StoreOrder.total), 0)).filter_by(store_id=store.id).group_by(StoreOrder.status).all()
    return jsonify([{"status": r[0], "revenue": float(r[1])} for r in results])


@app.route("/api/analytics/top-products", methods=["GET"])
@jwt_required()
def top_products():
    user_id = get_jwt_identity()
    store = Store.query.filter_by(owner_id=user_id).first()
    if not store:
        return jsonify([])
    products = StoreProduct.query.filter_by(store_id=store.id).order_by(StoreProduct.rating_avg.desc()).limit(5).all()
    return jsonify([p.to_dict() for p in products])


# ─────────────────────────────────────────────
#  BILLING ROUTES
# ─────────────────────────────────────────────

@app.route("/api/billing/plans", methods=["GET"])
def billing_plans():
    return jsonify(PLANS)


@app.route("/api/billing/current", methods=["GET"])
@jwt_required()
def billing_current():
    user_id = get_jwt_identity()
    store = Store.query.filter_by(owner_id=user_id).first()
    if not store:
        return jsonify({"error": "No store"}), 404
    sub = Subscription.query.filter_by(store_id=store.id).first()
    limits = Store.PLAN_LIMITS.get(store.plan, Store.PLAN_LIMITS["free"])
    return jsonify({"plan": store.plan, "limits": limits, "subscription": sub.to_dict() if sub else None})


@app.route("/api/billing/checkout", methods=["POST"])
@jwt_required()
def billing_checkout():
    user_id = get_jwt_identity()
    store = Store.query.filter_by(owner_id=user_id).first()
    if not store:
        return jsonify({"error": "No store"}), 404
    data = request.json
    plan = data.get("plan", "starter")
    if plan not in PLANS or plan == "free":
        return jsonify({"error": "Invalid plan"}), 400
    amount = PLANS[plan]["amount"]
    headers = {"Authorization": f"Bearer {PAYSTACK_SECRET}", "Content-Type": "application/json"}
    resp = http_requests.post("https://api.paystack.co/transaction/initialize", json={
        "email": store.owner_id, "amount": amount * 100,
        "metadata": {"store_id": store.id, "plan": plan},
        "callback_url": data.get("callback_url", ""),
    }, headers=headers, timeout=30)
    result = resp.json()
    if not result.get("status"):
        return jsonify({"error": result.get("message", "Payment failed")}), 400
    return jsonify({"authorization_url": result["data"]["authorization_url"], "reference": result["data"]["reference"]})


@app.route("/api/billing/webhook", methods=["POST"])
def billing_webhook():
    payload = request.json
    if payload.get("event") == "charge.success":
        ref = payload["data"]["reference"]
        headers = {"Authorization": f"Bearer {PAYSTACK_SECRET}"}
        resp = http_requests.get(f"https://api.paystack.co/transaction/verify/{ref}", headers=headers, timeout=30)
        result = resp.json()
        if result.get("status") and result["data"]["status"] == "success":
            meta = result["data"].get("metadata", {})
            store_id, plan = meta.get("store_id"), meta.get("plan")
            if store_id and plan:
                store = Store.query.get(store_id)
                if store:
                    store.plan = plan
                    sub = Subscription.query.filter_by(store_id=store_id).first()
                    if sub:
                        sub.plan = plan
                        sub.amount = PLANS[plan]["amount"]
                        sub.current_period_start = datetime.utcnow()
                        sub.current_period_end = datetime.utcnow() + timedelta(days=30)
                    else:
                        db.session.add(Subscription(
                            store_id=store_id, plan=plan, amount=PLANS[plan]["amount"],
                            current_period_start=datetime.utcnow(),
                            current_period_end=datetime.utcnow() + timedelta(days=30),
                        ))
                    db.session.commit()
    return jsonify({"received": True})


# ─────────────────────────────────────────────
#  PUBLIC / STORE FRONTEND ROUTES
# ─────────────────────────────────────────────

@app.route("/api/public/store/<slug>/products", methods=["GET"])
def public_store_products(slug):
    store = Store.query.filter_by(slug=slug, status="active").first()
    if not store:
        return jsonify({"error": "Store not found"}), 404
    page = request.args.get("page", 1, type=int)
    category = request.args.get("category", "")
    search = request.args.get("search", "")
    sort = request.args.get("sort", "newest")
    query = StoreProduct.query.filter_by(store_id=store.id, status="active")
    if category:
        query = query.filter_by(category=category)
    if search:
        query = query.filter(StoreProduct.name.ilike(f"%{search}%"))
    if sort == "price_asc":
        query = query.order_by(StoreProduct.price.asc())
    elif sort == "price_desc":
        query = query.order_by(StoreProduct.price.desc())
    elif sort == "rating":
        query = query.order_by(StoreProduct.rating_avg.desc())
    else:
        query = query.order_by(StoreProduct.created_at.desc())
    pagination = query.paginate(page=page, per_page=20, error_out=False)
    return jsonify({
        "store": store.to_dict(),
        "products": [p.to_dict() for p in pagination.items],
        "total": pagination.total, "pages": pagination.pages,
    })


@app.route("/api/public/store/<slug>/validate-coupon", methods=["POST"])
def public_validate_coupon(slug):
    store = Store.query.filter_by(slug=slug, status="active").first()
    if not store:
        return jsonify({"error": "Store not found"}), 404
    data = request.json
    code = data.get("code", "").strip().upper()
    cart_total = data.get("cart_total", 0)
    coupon = StoreCoupon.query.filter_by(store_id=store.id, code=code).first()
    if not coupon:
        return jsonify({"valid": False, "error": "Invalid coupon code"}), 404
    valid, err = coupon.is_valid(cart_total)
    if not valid:
        return jsonify({"valid": False, "error": err}), 400
    discount = cart_total * (float(coupon.discount_value) / 100) if coupon.discount_type == "percentage" else min(float(coupon.discount_value), cart_total)
    return jsonify({"valid": True, "code": coupon.code, "discount_type": coupon.discount_type, "discount_value": float(coupon.discount_value), "discount": round(discount, 2)})


# ─────────────────────────────────────────────
#  HEALTH
# ─────────────────────────────────────────────

@app.route("/api/health", methods=["GET"])
def health():
    try:
        db.session.execute(func.now())
        db_ok = True
    except Exception:
        db_ok = False
    return jsonify({"status": "healthy" if db_ok else "degraded", "database": "connected" if db_ok else "disconnected"}), 200 if db_ok else 503


# ─────────────────────────────────────────────
#  VERCEL HANDLER
# ─────────────────────────────────────────────

from serverless_wsgi import handle_request

def handler(request):
    return handle_request(app, request)
