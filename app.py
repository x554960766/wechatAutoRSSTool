#!/usr/bin/env python3
"""
微信公众号文章下载管理工具 — 桌面端应用
Flask 后端 + Web 前端

启动方式：
    python3 app.py              # 默认启动（浏览器模式）
    python3 app.py --port 5100  # 指定端口
"""

import os
import sys

def ensure_virtualenv():
    """检测当前是否运行在虚拟环境 venv312 中。
    如果不是，并且检测到本地存在 venv312，则自动使用 venv312 的 python 解释器重载当前脚本！
    """
    if getattr(sys, 'frozen', False):
        return
    project_root = os.path.dirname(os.path.abspath(__file__))
    venv_dir = os.path.join(project_root, 'venv312')
    if os.path.exists(venv_dir):
        if os.path.abspath(sys.prefix) == os.path.abspath(venv_dir) or os.environ.get("VIRTUAL_ENV") == venv_dir:
            return
        if sys.platform == 'win32':
            venv_python = os.path.join(venv_dir, 'Scripts', 'python.exe')
        else:
            venv_python = os.path.join(venv_dir, 'bin', 'python')
        if os.path.exists(venv_python):
            print(f"[Env Auto-Switch] 检测到虚拟环境，正在自动切换至: {venv_python}", flush=True)
            args = [venv_python] + sys.argv
            os.execv(venv_python, args)

ensure_virtualenv()

import argparse
import webbrowser
import threading
from pathlib import Path


from flask import Flask, send_from_directory
from flask_cors import CORS

from backend.runtime import configure_runtime, resource_dir

configure_runtime()

from backend.config import ensure_dirs
from backend.auth import auth_bp
from backend.accounts import accounts_bp
from backend.articles import articles_bp
from backend.proxy import proxy_bp
from backend.account_pool_api import account_pool_bp
from backend.douyin import douyin_bp
from backend.douyin_login import douyin_login_bp
from backend.douyin_auth import douyin_auth_bp
from backend.kuaishou import kuaishou_bp
from backend.kuaishou_auth import kuaishou_auth_bp
from backend.channels import channels_bp
from backend.transcode import transcode_bp
from backend.xiaohongshu import xhs_bp
from backend.xiaohongshu_login import xhs_login_bp
from backend.bilibili import bilibili_bp
from backend.bilibili_login import bilibili_login_bp
from backend.updater import updater_bp
from backend.waterwall import waterwall_bp

# ── Flask 应用 ────────────────────────────────────────────
static_folder_path = resource_dir() / "frontend"

app = Flask(
    __name__,
    static_folder=str(static_folder_path),
    static_url_path="",
)
CORS(app)

# 注册蓝图
app.register_blueprint(auth_bp)
app.register_blueprint(accounts_bp)
app.register_blueprint(articles_bp)
app.register_blueprint(proxy_bp)
app.register_blueprint(account_pool_bp)
app.register_blueprint(douyin_bp)
app.register_blueprint(douyin_login_bp)
app.register_blueprint(douyin_auth_bp)
app.register_blueprint(kuaishou_bp)
app.register_blueprint(kuaishou_auth_bp)
app.register_blueprint(channels_bp)
app.register_blueprint(transcode_bp)
app.register_blueprint(xhs_bp)
app.register_blueprint(xhs_login_bp)
app.register_blueprint(bilibili_bp)
app.register_blueprint(bilibili_login_bp)
app.register_blueprint(updater_bp)
app.register_blueprint(waterwall_bp)


# 确保必要目录与数据库结构就绪
ensure_dirs()
try:
    from backend.mitm_proxy import recover_stale_system_proxy
    recover_stale_system_proxy()
except Exception as _proxy_rec_ex:
    print(f"[Proxy] 启动代理残留恢复跳过: {_proxy_rec_ex}")

# 账号池旧数据迁移与会话激活保活线程
from backend.account_pool import migrate_legacy_config, start_session_keepalive_thread
migrate_legacy_config()
start_session_keepalive_thread()

# 微信/视频号同步助手（MITM抓包代理）默认保持关闭，需用户在页面手动开启
print("ℹ️ [App Init] 微信与视频号凭证同步助手代理默认关闭（需手动在页面开启）。", flush=True)

# 启动 RSS 自动抓取调度器
from backend.rss_scheduler import rss_scheduler
rss_scheduler.start()

# 启动小红书自动采集调度器
try:
    from backend.xhs_scheduler import xhs_collector
    xhs_collector.start()
    print("🚀 [App Init] 小红书自动采集调度器已启动", flush=True)
except Exception as xhs_err:
    print(f"⚠️ [App Init] 小红书自动采集调度器启动提示: {xhs_err}", flush=True)

# 启动凭证保活守护线程（默认禁用主动自动化操作，显式设置 ENABLE_REFRESH_DAEMON=1 或 --enable-refresh-daemon 时才启动）
if os.environ.get("ENABLE_REFRESH_DAEMON", "0") in ("1", "true", "True") or "--enable-refresh-daemon" in sys.argv:
    try:
        from scripts.auto_refresh_pc_wechat import start_background_refresh_daemon
        start_background_refresh_daemon()
    except Exception as daemon_err:
        print(f"⚠️ [App Init] 凭证保活守护线程启动提示: {daemon_err}", flush=True)
else:
    print("ℹ️ [App Init] 微信客户端凭证主动自动化保活已默认关闭（未启动）。", flush=True)




# ── 前端路由 ──────────────────────────────────────────────

@app.route("/")
def serve_index():
    """SPA 主页面"""
    return send_from_directory(app.static_folder, "index.html")


@app.route("/<path:path>")
def serve_static(path):
    """静态文件"""
    file_path = Path(app.static_folder) / path
    if file_path.exists():
        return send_from_directory(app.static_folder, path)
    # SPA fallback
    return send_from_directory(app.static_folder, "index.html")


# ── 应用设置 API ──────────────────────────────────────────

@app.route("/api/settings", methods=["GET"])
def get_settings():
    from backend.config import get_settings as _get
    from flask import jsonify
    return jsonify(_get())


@app.route("/api/settings", methods=["POST"])
def save_settings():
    from backend.config import get_settings as _get, save_settings as _save
    from flask import request, jsonify
    data = request.get_json() or {}
    settings = _get()
    settings.update(data)
    if "rss_interval_schedules_enabled" in data:
        settings["rss_interval_schedules_enabled"] = bool(settings.get("rss_interval_schedules_enabled"))
    if "rss_interval_schedules" in data:
        try:
            from backend.rss_scheduler import rss_scheduler
            settings["rss_interval_schedules"] = rss_scheduler.normalize_interval_schedules(
                settings.get("rss_interval_schedules")
            )
        except Exception:
            pass
    _save(settings)
    if any(
        k in data
        for k in (
            "rss_interval_schedules_enabled",
            "rss_interval_schedules",
            "rss_start_hour",
            "rss_start_minute",
            "rss_end_hour",
            "rss_end_minute",
        )
    ):
        try:
            from backend.rss_scheduler import rss_scheduler
            rss_scheduler.recalculate_schedules()
        except Exception:
            pass
    return jsonify({"message": "设置已保存"})


@app.route("/api/settings/backup/export", methods=["GET"])
def export_backup():
    from backend.config import export_backup_data
    from flask import jsonify
    return jsonify(export_backup_data())


@app.route("/api/settings/backup/import", methods=["POST"])
def import_backup():
    from backend.config import import_backup_data
    from flask import request, jsonify
    data = request.get_json() or {}
    result = import_backup_data(data)
    return jsonify(result)


@app.route("/api/settings/open-data-folder", methods=["POST"])
def open_data_folder():
    from backend.config import DATA_DIR
    from flask import jsonify
    import sys, os
    folder = str(DATA_DIR.resolve())
    if sys.platform == "darwin":
        os.system(f'open "{folder}"')
    elif sys.platform == "win32":
        os.startfile(folder)
    else:
        os.system(f'xdg-open "{folder}"')
    return jsonify({"success": True, "path": folder})


# ── 启动 ──────────────────────────────────────────────────

def open_browser(port: int):
    """延迟 1 秒后打开浏览器"""
    import time
    time.sleep(1)
    webbrowser.open(f"http://localhost:{port}")


def main():
    parser = argparse.ArgumentParser(description="微信公众号文章下载管理工具")
    parser.add_argument("--port", type=int, default=5200, help="服务端口 (默认 5200)")
    parser.add_argument("--host", type=str, default="127.0.0.1", help="监听地址")
    parser.add_argument("--no-browser", action="store_true", help="不自动打开浏览器")
    parser.add_argument("--no-refresh-daemon", action="store_true", help="不启动微信凭证保活守护线程")
    parser.add_argument("--debug", action="store_true", help="调试模式")
    args = parser.parse_args()

    os.environ["WECHAT_MP_PORT"] = str(args.port)
    ensure_dirs()

    print()
    print("=" * 56)
    print("  📱 微信公众号文章下载管理工具")
    print(f"  🌐 http://{args.host}:{args.port}")
    print("=" * 56)
    print()

    if not args.no_browser:
        threading.Thread(target=open_browser, args=(args.port,), daemon=True).start()

    try:
        app.run(
            host=args.host,
            port=args.port,
            debug=args.debug,
            threaded=True,
        )
    finally:
        try:
            from backend.mitm_proxy import ProxyManager
            ProxyManager.get_instance().stop()
        except Exception as ep:
            print(f"Error stopping Channels proxy on shutdown: {ep}")



if __name__ == "__main__":
    main()
