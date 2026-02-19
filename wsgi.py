"""WSGI entry point for gunicorn/uWSGI deployment."""

from mini_fiction.application import create_app

application = create_app()

if __name__ == '__main__':
    application.run()
