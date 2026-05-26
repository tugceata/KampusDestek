from flask import Flask
from flask_cors import CORS
from flask_migrate import Migrate
from flask_jwt_extended import JWTManager

# db tek bir yerde tanımlanır: app.models
# Böylece tüm uygulama aynı SQLAlchemy örneğini kullanır
from app.models import db

migrate = Migrate()
jwt = JWTManager()

def create_app():
    app = Flask(__name__)
    app.config.from_object('app.config.Config')

    CORS(app, resources={r"/api/*": {"origins": "*"}})

    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)

    # Blueprint'leri import & register et
    from app.routes.auth import auth_bp
    from app.routes.mood import mood_bp
    from app.routes.user import user_bp
    from app.routes.forum import forum_bp
    from app.routes.blog import blog_bp
    from app.routes.motivation import motivation_bp
    from app.routes.user_features import user_features_bp
    from app.routes.quiz import quiz_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(mood_bp, url_prefix="/api/mood")
    app.register_blueprint(user_bp, url_prefix="/api/users")
    app.register_blueprint(forum_bp, url_prefix="/api/forum")
    app.register_blueprint(blog_bp, url_prefix="/api/blog")
    app.register_blueprint(motivation_bp, url_prefix="/api/motivation")
    app.register_blueprint(user_features_bp, url_prefix='/api/user')
    app.register_blueprint(quiz_bp, url_prefix='/api/quiz')
    
    from app.routes.pdr import pdr_bp
    app.register_blueprint(pdr_bp, url_prefix="/api/pdr")

    from app.routes.admin import admin_bp
    app.register_blueprint(admin_bp, url_prefix="/api/admin")

    return app