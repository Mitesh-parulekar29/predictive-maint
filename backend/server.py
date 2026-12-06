from a2wsgi import WSGIMiddleware

from run import app as flask_app

app = WSGIMiddleware(flask_app)
