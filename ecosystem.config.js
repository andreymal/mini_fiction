/**
 * PM2 Ecosystem Configuration for mini_fiction
 *
 * Usage:
 *   pm2 start ecosystem.config.js          # Start all apps
 *   pm2 stop ecosystem.config.js           # Stop all apps
 *   pm2 restart ecosystem.config.js        # Restart all apps
 *   pm2 reload ecosystem.config.js         # Zero-downtime reload (web only)
 *   pm2 logs                               # View logs
 *   pm2 monit                              # Monitor processes
 *
 * Prerequisites:
 *   pip install gunicorn
 *   redis-server must be running (for celery broker)
 *
 * Environment:
 *   Copy local_settings.example.py to local_settings.py and configure it.
 *   Set MINIFICTION_SETTINGS env var to point to your settings class.
 */

module.exports = {
  apps: [
    {
      // ─── Web Application (gunicorn + Flask) ────────────────────────────
      name: 'mini-fiction-web',
      script: 'gunicorn',
      args: [
        'wsgi:application',
        '--bind', '0.0.0.0:5000',
        '--workers', '4',
        '--worker-class', 'sync',
        '--timeout', '60',
        '--max-requests', '1000',
        '--max-requests-jitter', '100',
        '--access-logfile', '-',
        '--error-logfile', '-',
        '--log-level', 'info',
      ].join(' '),
      interpreter: 'none',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      restart_delay: 3000,
      max_restarts: 10,
      env: {
        NODE_ENV: 'production',
        FLASK_ENV: 'production',
      },
      env_development: {
        NODE_ENV: 'development',
        FLASK_ENV: 'development',
        FLASK_DEBUG: '1',
      },
      // Log files
      out_file: './logs/web-out.log',
      error_file: './logs/web-error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
    },

    {
      // ─── Celery Worker (async tasks: email, search indexing, etc.) ─────
      name: 'mini-fiction-celery',
      script: 'celery',
      args: [
        '-A', 'mini_fiction.celery',
        'worker',
        '--loglevel=info',
        '--concurrency=2',
        '--max-tasks-per-child=500',
      ].join(' '),
      interpreter: 'none',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '256M',
      restart_delay: 5000,
      max_restarts: 10,
      env: {
        NODE_ENV: 'production',
      },
      // Log files
      out_file: './logs/celery-out.log',
      error_file: './logs/celery-error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
    },

    {
      // ─── Celery Beat (periodic tasks scheduler, optional) ──────────────
      // Enable this if you use periodic/scheduled tasks.
      // name: 'mini-fiction-celery-beat',
      // script: 'celery',
      // args: '-A mini_fiction.celery beat --loglevel=info',
      // interpreter: 'none',
      // instances: 1,
      // autorestart: true,
      // watch: false,
      // restart_delay: 5000,
      // max_restarts: 10,
      // env: { NODE_ENV: 'production' },
      // out_file: './logs/celery-beat-out.log',
      // error_file: './logs/celery-beat-error.log',
    },
  ],
};
