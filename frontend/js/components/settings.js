/**
 * 系统设置页面组件
 */
const SettingsPage = {
    settings: {},
    rssIntervalSchedules: [],
    cookiePollTimer: null,

    render() {
        let startOptions = '';
        for (let i = 0; i <= 23; i++) {
            startOptions += `<option value="${i}">${i} 点</option>`;
        }
        let endOptions = '';
        for (let i = 0; i <= 24; i++) {
            endOptions += `<option value="${i}">${i} 点</option>`;
        }
        let minuteOptions = '';
        for (let i = 0; i <= 59; i++) {
            const label = String(i).padStart(2, '0');
            minuteOptions += `<option value="${i}">${label} 分</option>`;
        }

        return `
            <div class="page-header">
                <h2 class="page-title">系统设置</h2>
                <p class="page-description">配置文章抓取、并发下载选项及文件存储目录</p>
            </div>

            <div class="grid grid-2" style="gap: var(--spacing-lg);">
                <!-- 下载配置 -->
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">📥 下载与存储配置</h3>
                    </div>
                    <div class="card-body" style="padding: 0 var(--spacing-md) var(--spacing-md);">
                        <div class="form-group">
                            <label class="form-label" for="setting-download-dir">存储目录</label>
                            <input type="text" class="form-input" id="setting-download-dir" placeholder="请输入绝对路径..." />
                            <div class="form-hint">下载的文章、图片和视频将保存在该目录下</div>
                        </div>

                        <div class="form-group">
                            <label class="form-label" for="setting-concurrent">并发下载数 (图片/媒体)</label>
                            <input type="number" class="form-input" id="setting-concurrent" min="1" max="10" />
                            <div class="form-hint">并发下载静态资源的线程数，建议设为 1-3，过高可能被微信限制</div>
                        </div>

                        <div class="form-group" style="display: flex; gap: 24px; margin-top: var(--spacing-md);">
                            <label class="form-checkbox-label" style="display: flex; align-items: center; gap: 8px; cursor: pointer; user-select: none;">
                                <input type="checkbox" id="setting-save-images" style="width: 18px; height: 18px; accent-color: var(--primary);" />
                                <span>自动下载文章图片</span>
                            </label>
                            <label class="form-checkbox-label" style="display: flex; align-items: center; gap: 8px; cursor: pointer; user-select: none;">
                                <input type="checkbox" id="setting-save-videos" style="width: 18px; height: 18px; accent-color: var(--primary);" />
                                <span>自动下载文章视频</span>
                            </label>
                        </div>
                    </div>
                </div>

                <!-- 抓取配置 -->
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">⚙️ 抓取与防封配置</h3>
                    </div>
                    <div class="card-body" style="padding: 0 var(--spacing-md) var(--spacing-md);">
                        <div class="form-group">
                            <label class="form-label" for="setting-delay">请求延迟间隔 (秒)</label>
                            <div style="display: flex; align-items: center; gap: 12px;">
                                <input type="range" id="setting-delay-range" min="0.2" max="5.0" step="0.1" style="flex: 1; accent-color: var(--primary);" oninput="document.getElementById('setting-delay').value = this.value" />
                                <input type="number" class="form-input" id="setting-delay" min="0.2" max="5.0" step="0.1" style="width: 80px;" oninput="document.getElementById('setting-delay-range').value = this.value" />
                            </div>
                            <div class="form-hint" style="color: var(--badge-warning-color);">频率过高极易导致微信号被封禁！建议设置 1.0 秒以上</div>
                        </div>

                        <div class="form-group">
                            <label class="form-label" for="setting-page-size">单页拉取数量</label>
                            <input type="number" class="form-input" id="setting-page-size" min="1" max="20" />
                            <div class="form-hint">每次请求微信服务器拉取的文章条数（建议 5-10 条）</div>
                        </div>

                        <div class="form-group">
                            <label class="form-label" for="setting-max-articles">批量拉取最大上限</label>
                            <input type="number" class="form-input" id="setting-max-articles" min="10" max="500" />
                            <div class="form-hint">一次批量拉取公众号文章的最大数量上限</div>
                        </div>

                        <div class="form-group">
                            <label class="form-label" for="setting-max-retries">最大重试次数</label>
                            <input type="number" class="form-input" id="setting-max-retries" min="0" max="10" />
                            <div class="form-hint">请求失败或超时后的自动重试次数</div>
                        </div>
                    </div>
                </div>

                <!-- 视频号解析配置 -->
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">🟢 视频号服务配置</h3>
                    </div>
                    <div class="card-body" style="padding: 0 var(--spacing-md) var(--spacing-md);">
                        <div class="form-group" style="margin-top: var(--spacing-md);">
                            <label class="form-label" for="setting-channels-worker">自定义 Worker 域名 (私有云端)</label>
                            <input type="text" class="form-input" id="setting-channels-worker" placeholder="https://your-worker.your-name.workers.dev" />
                            <div class="form-hint">配置您专属的 Cloudflare Worker 网页中转解析服务，避免共享公共解析站。</div>
                        </div>
                        <div class="form-group" style="margin-top: var(--spacing-md);">
                            <label class="form-label" for="setting-channels-template">视频号文件名模板 (留空使用默认命名)</label>
                            <input type="text" class="form-input" id="setting-channels-template" placeholder="例如：{date}_{author}_{title}_{resolution}" />
                            <div class="form-hint">可用占位符：<code>{date}</code> <code>{datetime}</code> <code>{author}</code> <code>{title}</code> <code>{video_id}</code> <code>{resolution}</code> <code>{duration}</code></div>
                        </div>
                        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:var(--spacing-sm);">
                            <div class="form-group">
                                <label class="form-label" for="setting-channels-concurrency">队列并发下载数 (1-4)</label>
                                <input type="number" class="form-input" id="setting-channels-concurrency" min="1" max="4" />
                            </div>
                            <div class="form-group">
                                <label class="form-label" for="setting-channels-retries">断点续传自动重试次数 (0-6)</label>
                                <input type="number" class="form-input" id="setting-channels-retries" min="0" max="6" />
                            </div>
                        </div>
                        <label class="form-checkbox-label" style="display:flex;align-items:center;gap:8px;margin-top:6px;">
                            <input type="checkbox" id="setting-channels-browse-capture" style="width:18px;height:18px;accent-color:var(--primary);" />
                            <span>开启无感浏览捕获池（刷视频号自动收录到「采集与队列」）</span>
                        </label>
                    </div>
                </div>

                <!-- 视频号自动采集配置 -->
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">🤖 视频号自动采集配置</h3>
                    </div>
                    <div class="card-body" style="padding: 0 var(--spacing-md) var(--spacing-md);">
                        <div class="form-group" style="margin-top: var(--spacing-md);">
                            <label class="form-checkbox-label" style="display: flex; align-items: center; gap: 8px; cursor: pointer; user-select: none;">
                                <input type="checkbox" id="setting-channels-auto-harvest" style="width: 18px; height: 18px; accent-color: var(--primary);" />
                                <span>启用定时自动采集全部关注</span>
                            </label>
                            <div class="form-hint">需在微信里保持视频号页面（首页或主页）开着，注入脚本才会按时自动采集。</div>
                        </div>
                        <div style="display: flex; gap: 16px;">
                            <div class="form-group" style="flex: 1;">
                                <label class="form-label" for="setting-channels-harvest-interval">采集间隔</label>
                                <select class="form-input" id="setting-channels-harvest-interval">
                                    <option value="1">每 1 小时</option>
                                    <option value="2">每 2 小时</option>
                                    <option value="4">每 4 小时</option>
                                    <option value="6">每 6 小时</option>
                                    <option value="12">每 12 小时</option>
                                </select>
                                <div class="form-hint">实际触发时刻会在此间隔上随机抖动，避免每天固定钟点。</div>
                            </div>
                            <div class="form-group" style="flex: 1;">
                                <label class="form-label" for="setting-channels-harvest-max">单作者上限（条/次）</label>
                                <input type="number" class="form-input" id="setting-channels-harvest-max" min="0" step="1" placeholder="30" />
                                <div class="form-hint">每个作者单次最多采集并上传多少条；0 = 不限。上传数据与采集一致。</div>
                            </div>
                            <div class="form-group" style="flex: 1;">
                                <label class="form-label" for="setting-channels-harvest-session-cap">单次采集作者数上限</label>
                                <input type="number" class="form-input" id="setting-channels-harvest-session-cap" min="0" step="1" placeholder="0" />
                                <div class="form-hint">单次任务最多处理多少个关注作者；0 = 采集全部关注作者。</div>
                            </div>
                        </div>
                        <div style="display: flex; gap: 16px;">
                            <div class="form-group" style="flex: 1;">
                                <label class="form-label" for="setting-channels-harvest-start">允许开始时间</label>
                                <select class="form-input" id="setting-channels-harvest-start">
                                    ${startOptions}
                                </select>
                            </div>
                            <div class="form-group" style="flex: 1;">
                                <label class="form-label" for="setting-channels-harvest-end">允许结束时间</label>
                                <select class="form-input" id="setting-channels-harvest-end">
                                    ${endOptions}
                                </select>
                            </div>
                        </div>
                        <div class="form-hint">仅在设置的时间范围内才会触发自动采集，24 点表示当天结束。</div>
                    </div>
                </div>

                <!-- 视频号上传服务器配置 -->
                <div class="card">
                    <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                        <h3 class="card-title">☁️ 视频号上传服务器配置</h3>
                        <button class="btn btn-secondary btn-sm" onclick="SettingsPage.showChannelsUploadLog()" style="padding: 4px 12px; font-size: 0.82rem;">📋 查看上传日志</button>
                    </div>
                    <div class="card-body" style="padding: 0 var(--spacing-md) var(--spacing-md);">
                        <div class="form-group" style="margin-top: var(--spacing-md);">
                            <label class="form-checkbox-label" style="display: flex; align-items: center; gap: 8px; cursor: pointer; user-select: none;">
                                <input type="checkbox" id="setting-channels-upload-enabled" style="width: 18px; height: 18px; accent-color: var(--primary);" />
                                <span>启用自动上传到服务器</span>
                            </label>
                            <div class="form-hint">每次采集完成后，自动将新作品下载→上传腾讯云COS→推送到服务器。</div>
                        </div>
                        <div style="display: flex; gap: 12px;">
                            <div class="form-group" style="flex: 2;">
                                <label class="form-label" for="setting-channels-upload-url">服务器接收地址</label>
                                <input type="text" class="form-input" id="setting-channels-upload-url" placeholder="https://your-server.com/api/data/submitVideos" />
                            </div>
                            <div class="form-group" style="flex: 1;">
                                <label class="form-label" for="setting-channels-device-id">设备 ID (deviceId)</label>
                                <input type="text" class="form-input" id="setting-channels-device-id" placeholder="视频号_caiji2" />
                            </div>
                        </div>
                        <div class="form-group">
                            <label class="form-label">腾讯云 COS 凭证配置</label>
                            <div style="margin-bottom: 12px;">
                                <label class="form-label" for="setting-cos-token-api-url" style="font-size: 0.82rem; color: var(--text-muted);">🔑 方式一：COS 临时凭证接口地址 (STS URL, 推荐)</label>
                                <input type="text" class="form-input" id="setting-cos-token-api-url" placeholder="如 https://your-server.com/api/data/getCosToken" />
                                <div class="form-hint">配置接口后将自动请求该地址获取 COS 临时凭证 (tmpSecretId, tmpSecretKey, sessionToken)，无需暴露固定私钥。</div>
                            </div>
                            
                            <details style="border: 1px dashed var(--border-color); border-radius: 8px; padding: 8px 12px; background: rgba(0,0,0,0.02);">
                                <summary style="font-size: 0.82rem; color: var(--text-muted); cursor: pointer; user-select: none;">🛠️ 方式二：静态 COS 凭证配置 (备用回退)</summary>
                                <div style="display: grid; gap: 10px; margin-top: 10px;">
                                    <input type="text" class="form-input" id="setting-cos-secret-id" placeholder="SecretId" />
                                    <input type="password" class="form-input" id="setting-cos-secret-key" placeholder="SecretKey" />
                                    <div style="display: flex; gap: 12px;">
                                        <input type="text" class="form-input" id="setting-cos-region" placeholder="Region (如 ap-guangzhou)" style="flex: 1;" />
                                        <input type="text" class="form-input" id="setting-cos-bucket" placeholder="Bucket (如 my-bucket-1234567890)" style="flex: 1;" />
                                    </div>
                                    <input type="text" class="form-input" id="setting-cos-cds-domain" placeholder="访问域名 (如 https://bucket.cos.ap-guangzhou.myqcloud.com/)" />
                                    <input type="text" class="form-input" id="setting-cos-prefix" placeholder="前缀路径 (如 channels/)" />
                                </div>
                            </details>
                        </div>
                    </div>
                </div>

                <!-- B站下载配置 -->
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">📺 Bilibili 下载配置</h3>
                    </div>
                    <div class="card-body" style="padding: 0 var(--spacing-md) var(--spacing-md);">
                        <div class="form-group" style="margin-top: var(--spacing-md);">
                            <label class="form-label" for="setting-bili-quality">默认视频分辨率</label>
                            <select class="form-input" id="setting-bili-quality">
                                <option value="vip">1080P 高码率 / 4K (需要登录大会员账号)</option>
                                <option value="1080p">1080P 普通 (需要登录普通账号)</option>
                                <option value="720p">720P 高清 (未登录默认)</option>
                                <option value="360p">360P 标清 (省流/防卡顿)</option>
                            </select>
                            <div class="form-hint">未登录状态下，即便选择 1080P/4K，B站 接口也会降级返回 720P。</div>
                        </div>

                        <div class="form-group" style="display: flex; gap: 24px; margin-top: var(--spacing-md);">
                            <label class="form-checkbox-label" style="display: flex; align-items: center; gap: 8px; cursor: pointer; user-select: none;">
                                <input type="checkbox" id="setting-bili-danmaku" style="width: 18px; height: 18px; accent-color: var(--primary);" />
                                <span>下载弹幕并转为 ASS 轴</span>
                            </label>
                            <label class="form-checkbox-label" style="display: flex; align-items: center; gap: 8px; cursor: pointer; user-select: none;">
                                <input type="checkbox" id="setting-bili-subtitle" style="width: 18px; height: 18px; accent-color: var(--primary);" />
                                <span>下载内置字幕并转为 SRT</span>
                            </label>
                        </div>
                    </div>
                </div>

                <!-- RSS 订阅配置 -->
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">📡 RSS 订阅时间段配置</h3>
                    </div>
                    <div class="card-body" style="padding: 0 var(--spacing-md) var(--spacing-md);">
                        <!-- 时间配置 — 控制整体自动抓取，始终可见 -->
                        <div style="display: flex; gap: 16px; margin-top: var(--spacing-md);">
                            <div class="form-group" style="flex: 1;">
                                <label class="form-label" for="setting-rss-start-hour">开始时间</label>
                                <div style="display: flex; gap: 8px;">
                                    <select class="form-input" id="setting-rss-start-hour" style="min-width: 0;">
                                        ${startOptions}
                                    </select>
                                    <select class="form-input" id="setting-rss-start-minute" style="min-width: 0;">
                                        ${minuteOptions}
                                    </select>
                                </div>
                                <div class="form-hint">自动采集开始时间，支持分钟</div>
                            </div>
                            <div class="form-group" style="flex: 1;">
                                <label class="form-label" for="setting-rss-end-hour">结束时间</label>
                                <div style="display: flex; gap: 8px;">
                                    <select class="form-input" id="setting-rss-end-hour" style="min-width: 0;" onchange="SettingsPage.syncRssEndMinute()">
                                        ${endOptions}
                                    </select>
                                    <select class="form-input" id="setting-rss-end-minute" style="min-width: 0;">
                                        ${minuteOptions}
                                    </select>
                                </div>
                                <div class="form-hint">自动采集结束时间，24 点仅支持 00 分</div>
                            </div>
                        <div class="form-hint" style="margin-top: 8px;">默认 00:00 到 24:00 整天采集，只有在设置的时间范围内才会执行 RSS 自动采集</div>

                        <hr style="border: 0; border-top: 1px solid var(--border-color); margin: var(--spacing-md) 0;" />

                        <!-- 全局分时间段抓取间隔配置 -->
                        <div class="form-group">
                            <label class="form-checkbox-label" style="display: flex; align-items: center; gap: 8px; cursor: pointer; user-select: none;">
                                <input type="checkbox" id="setting-rss-schedules-enabled" onchange="SettingsPage.toggleRssSchedules()" style="width: 18px; height: 18px; accent-color: var(--primary);" />
                                <span>启用全局分时间段抓取间隔</span>
                            </label>
                            <div class="form-hint">对未单独配置分时段的订阅生效，可实现白天/工作时段快速抓取、夜间低频抓取（支持跨午夜如 22:00-08:00）</div>
                        </div>
                        <div id="setting-rss-schedules-panel" class="collapsible-panel">
                            <div class="collapsible-inner">
                                <div style="margin-top: 10px; padding: 12px; border: 1px solid var(--border-color); border-radius: var(--radius-md); background: var(--bg-glass);">
                                    <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 10px;">
                                        <span style="font-size: 0.8rem; color: var(--text-muted);">快捷模板：</span>
                                        <button type="button" class="btn btn-secondary btn-sm" style="padding: 3px 8px; font-size: 0.75rem;" onclick="SettingsPage.applyRssSchedulePreset('day_night')">白天快 / 夜间慢</button>
                                        <button type="button" class="btn btn-secondary btn-sm" style="padding: 3px 8px; font-size: 0.75rem;" onclick="SettingsPage.applyRssSchedulePreset('work_hours')">上班时段快速</button>
                                    </div>
                                    <div id="setting-rss-schedule-rows" style="display: flex; flex-direction: column; gap: 8px;"></div>
                                    <div style="margin-top: 10px;">
                                        <button type="button" class="btn btn-secondary btn-sm" onclick="SettingsPage.addRssScheduleRow()">+ 添加时间段</button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <hr style="border: 0; border-top: 1px solid var(--border-color); margin: var(--spacing-md) 0;" />

                        <!-- 上传开关 + 上传配置 — 仅控制上传行为 -->
                        <div class="form-group">
                            <label class="form-checkbox-label" style="display: flex; align-items: center; gap: 8px; cursor: pointer; user-select: none;">
                                <input type="checkbox" id="setting-rss-upload-enabled" onchange="SettingsPage.toggleRssUpload()" style="width: 18px; height: 18px; accent-color: var(--primary);" />
                                <span>RSS 新文章上传到服务器</span>
                            </label>
                            <div class="form-hint">开启后自动抓取下载成功时上传新文章到指定接口</div>
                        </div>
                        <div id="setting-rss-upload-panel" class="collapsible-panel">
                            <div class="collapsible-inner">
                                <div class="form-group" style="margin-top: var(--spacing-md);">
                                    <label class="form-label" for="setting-device-id">设备 ID (deviceId)</label>
                                    <input type="text" class="form-input" id="setting-device-id" placeholder="请输入设备 ID..." />
                                    <div class="form-hint">RSS 上传接口 payload 中的 deviceId 配置</div>
                                </div>
                                <div class="form-group">
                                    <label class="form-label" for="setting-rss-upload-url">上传接口地址</label>
                                    <input type="url" class="form-input" id="setting-rss-upload-url" placeholder="https://example.com/api/data/gzhAdd" />
                                    <div class="form-hint">接口接收 articles 与 deviceId；正文 content 会以 base64 字符串上传</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 小红书上传与 COS 配置 -->
                <div class="card">
                    <div class="card-header">
                        <h3 class="card-title">📕 小红书新作品上传到服务器</h3>
                    </div>
                    <div class="card-body" style="padding: 0 var(--spacing-md) var(--spacing-md);">
                        <div class="form-group" style="margin-top: var(--spacing-md);">
                            <label class="form-checkbox-label" style="display: flex; align-items: center; gap: 8px; cursor: pointer; user-select: none;">
                                <input type="checkbox" id="setting-xhs-upload-enabled" onchange="SettingsPage.toggleXhsUpload()" style="width: 18px; height: 18px; accent-color: var(--primary);" />
                                <span>小红书新作品上传到服务器 (含视频腾讯云 COS 链接)</span>
                            </label>
                            <div class="form-hint">开启后，下载视频将自动传腾讯云 COS，并将视频链接与文字描述合并写入 data.json，按公众号相同接口推送到服务器</div>
                        </div>
                        <div id="setting-xhs-upload-panel" class="collapsible-panel">
                            <div class="collapsible-inner">
                                <div class="form-group" style="margin-top: var(--spacing-md);">
                                    <label class="form-label" for="setting-xhs-device-id">设备 ID (deviceId)</label>
                                    <input type="text" class="form-input" id="setting-xhs-device-id" placeholder="小红书_caiji100" />
                                    <div class="form-hint">小红书上传接口 payload 中的 deviceId 配置</div>
                                </div>
                                <div class="form-group">
                                    <label class="form-label" for="setting-xhs-upload-url">小红书上传接口地址</label>
                                    <input type="url" class="form-input" id="setting-xhs-upload-url" placeholder="https://example.com/api/data/gzhAdd (为空默认复用公众号上传接口)" />
                                    <div class="form-hint">留空时自动使用上方配置的公众号上传接口地址</div>
                                </div>
                                <div class="form-group">
                                    <label class="form-label" for="setting-xhs-cos-prefix">COS 视频存储前缀</label>
                                    <input type="text" class="form-input" id="setting-xhs-cos-prefix" placeholder="channels/" />
                                    <div class="form-hint">腾讯云 COS 上传前缀路径，凭证复用视频号区域的 COS 配置</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            <!-- 缓存与备份管理 -->
            <div class="card" style="margin-top: var(--spacing-lg);">
                <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                    <h3 class="card-title">💾 采集配置与收藏公众号 缓存与备份管理</h3>
                    <span class="badge badge-info" style="padding: 4px 8px; font-size: 0.8rem;">跨版本自动保留</span>
                </div>
                <div class="card-body">
                    <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 16px; line-height: 1.6;">
                        软件已支持跨版本持久化缓存。更新安装新版本时，自动化采集配置（时间段、上传开关等）与收藏公众号将自动保留在系统 AppData 目录中。
                        您也可以随时导出备份 JSON 文件，在不同电脑或安装包之间一键迁移与恢复。
                    </p>
                    <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: center;">
                        <button class="btn btn-primary" onclick="SettingsPage.exportBackup()" style="display: flex; align-items: center; gap: 6px;">
                            📥 导出备份 (配置与收藏公众号)
                        </button>
                        <button class="btn btn-secondary" onclick="document.getElementById('import-backup-file-input').click()" style="display: flex; align-items: center; gap: 6px;">
                            📤 导入恢复备份
                        </button>
                        <input type="file" id="import-backup-file-input" accept=".json" style="display: none;" onchange="SettingsPage.importBackup(event)" />
                        <button class="btn btn-outline" onclick="SettingsPage.openDataFolder()" style="display: flex; align-items: center; gap: 6px;">
                            📁 打开本地数据缓存目录
                        </button>
                    </div>
                </div>
            </div>

            <div class="card" style="margin-top: var(--spacing-lg);">
                <div class="card-body" style="display: flex; justify-content: space-between; align-items: center;">
                    <div style="color: var(--text-muted); font-size: 0.88rem;">
                        💡 修改后的配置将在下一次抓取/下载任务中生效。
                    </div>
                    <div class="btn-group">
                        <button class="btn btn-secondary" onclick="SettingsPage.resetDefaults()">恢复默认</button>
                        <button class="btn btn-primary" onclick="SettingsPage.saveSettings()">💾 保存设置</button>
                    </div>
                </div>
            </div>
        `;
    },

    async init() {
        await this.loadSettings();
    },

    /** SPA 路由复用缓存页时调用，重新从后端拉取最新设置 */
    async onShow() {
        await this.loadSettings();
    },

    destroy() {
        if (this.cookiePollTimer) {
            clearInterval(this.cookiePollTimer);
            this.cookiePollTimer = null;
        }
    },

    async loadSettings() {
        try {
            const data = await API.settings.get();
            this.settings = data;
            this.populateUI(data);
        } catch (err) {
            Toast.error('加载系统配置失败');
        }
    },

    populateUI(data) {
        const dirInput = document.getElementById('setting-download-dir');
        const concurrentInput = document.getElementById('setting-concurrent');
        const saveImagesCheck = document.getElementById('setting-save-images');
        const saveVideosCheck = document.getElementById('setting-save-videos');
        const delayRange = document.getElementById('setting-delay-range');
        const delayInput = document.getElementById('setting-delay');
        const pageSizeInput = document.getElementById('setting-page-size');
        const maxArticlesInput = document.getElementById('setting-max-articles');
        const maxRetriesInput = document.getElementById('setting-max-retries');
        const chWorkerInput = document.getElementById('setting-channels-worker');
        const deviceIdInput = document.getElementById('setting-device-id');
        const rssStartHour = document.getElementById('setting-rss-start-hour');
        const rssStartMinute = document.getElementById('setting-rss-start-minute');
        const rssEndHour = document.getElementById('setting-rss-end-hour');
        const rssEndMinute = document.getElementById('setting-rss-end-minute');
        const rssSchedulesEnabled = document.getElementById('setting-rss-schedules-enabled');
        const rssUploadEnabled = document.getElementById('setting-rss-upload-enabled');
        const rssUploadUrl = document.getElementById('setting-rss-upload-url');
        
        const biliQuality = document.getElementById('setting-bili-quality');
        const biliDanmaku = document.getElementById('setting-bili-danmaku');
        const biliSubtitle = document.getElementById('setting-bili-subtitle');

        if (dirInput) dirInput.value = data.download_dir || '';
        if (concurrentInput) concurrentInput.value = data.concurrent_downloads || 1;
        if (saveImagesCheck) saveImagesCheck.checked = !!data.auto_save_images;
        if (saveVideosCheck) saveVideosCheck.checked = !!data.auto_save_videos;
        if (delayInput) delayInput.value = data.request_delay || 0.8;
        if (delayRange) delayRange.value = data.request_delay || 0.8;
        if (pageSizeInput) pageSizeInput.value = data.page_size || 10;
        if (maxArticlesInput) maxArticlesInput.value = data.max_articles || 50;
        if (maxRetriesInput) maxRetriesInput.value = data.max_retries || 3;
        if (chWorkerInput) chWorkerInput.value = data.custom_channels_worker || '';
        const chTmplInput = document.getElementById('setting-channels-template');
        if (chTmplInput) chTmplInput.value = data.channels_filename_template || '';
        const chConcInput = document.getElementById('setting-channels-concurrency');
        if (chConcInput) chConcInput.value = data.channels_download_concurrency || 2;
        const chRetryInput = document.getElementById('setting-channels-retries');
        if (chRetryInput) chRetryInput.value = data.channels_download_retries !== undefined ? data.channels_download_retries : 3;
        const chBrowseCheck = document.getElementById('setting-channels-browse-capture');
        if (chBrowseCheck) chBrowseCheck.checked = data.channels_browse_capture !== false;
        if (deviceIdInput) deviceIdInput.value = data.device_id || '公众号_caiji100';
        if (rssStartHour) rssStartHour.value = data.rss_start_hour !== undefined ? data.rss_start_hour : 0;
        if (rssStartMinute) rssStartMinute.value = data.rss_start_minute !== undefined ? data.rss_start_minute : 0;
        if (rssEndHour) rssEndHour.value = data.rss_end_hour !== undefined ? data.rss_end_hour : 24;
        if (rssEndMinute) rssEndMinute.value = data.rss_end_minute !== undefined ? data.rss_end_minute : 0;
        this.rssIntervalSchedules = Array.isArray(data.rss_interval_schedules)
            ? data.rss_interval_schedules.map(r => ({
                start: r.start || '08:00',
                end: r.end === '24:00' ? '00:00' : (r.end || '22:00'),
                interval_minutes: parseInt(r.interval_minutes, 10) || 60,
            }))
            : [];
        if (rssSchedulesEnabled) rssSchedulesEnabled.checked = !!data.rss_interval_schedules_enabled;
        if (rssUploadEnabled) rssUploadEnabled.checked = data.rss_upload_enabled !== undefined ? !!data.rss_upload_enabled : false;
        if (rssUploadUrl) rssUploadUrl.value = data.rss_upload_url || '';
        
        if (biliQuality) biliQuality.value = data.bili_video_quality || '1080p';
        if (biliDanmaku) biliDanmaku.checked = data.bili_download_danmaku !== undefined ? !!data.bili_download_danmaku : true;
        if (biliSubtitle) biliSubtitle.checked = data.bili_download_subtitle !== undefined ? !!data.bili_download_subtitle : true;

        const chAutoHarvest = document.getElementById('setting-channels-auto-harvest');
        const chHarvestInterval = document.getElementById('setting-channels-harvest-interval');
        const chHarvestStart = document.getElementById('setting-channels-harvest-start');
        const chHarvestEnd = document.getElementById('setting-channels-harvest-end');
        const chHarvestMax = document.getElementById('setting-channels-harvest-max');
        const chHarvestSessionCap = document.getElementById('setting-channels-harvest-session-cap');
        if (chAutoHarvest) chAutoHarvest.checked = !!data.channels_auto_harvest_enabled;
        if (chHarvestInterval) chHarvestInterval.value = data.channels_harvest_interval_hours !== undefined ? data.channels_harvest_interval_hours : 6;
        if (chHarvestStart) chHarvestStart.value = data.channels_harvest_window_start_hour !== undefined ? data.channels_harvest_window_start_hour : 8;
        if (chHarvestEnd) chHarvestEnd.value = data.channels_harvest_window_end_hour !== undefined ? data.channels_harvest_window_end_hour : 24;
        if (chHarvestMax) chHarvestMax.value = data.channels_harvest_max_per_author !== undefined ? data.channels_harvest_max_per_author : 30;
        if (chHarvestSessionCap) chHarvestSessionCap.value = data.channels_harvest_session_cap !== undefined ? data.channels_harvest_session_cap : 0;

        const chUploadEnabled = document.getElementById('setting-channels-upload-enabled');
        const chUploadUrl = document.getElementById('setting-channels-upload-url');
        const cosTokenApiUrl = document.getElementById('setting-cos-token-api-url');
        const cosSecretId = document.getElementById('setting-cos-secret-id');
        const cosSecretKey = document.getElementById('setting-cos-secret-key');
        const cosRegion = document.getElementById('setting-cos-region');
        const cosBucket = document.getElementById('setting-cos-bucket');
        const cosPrefix = document.getElementById('setting-cos-prefix');
        const cosCdsDomain = document.getElementById('setting-cos-cds-domain');
        const chDeviceId = document.getElementById('setting-channels-device-id');
        if (chUploadEnabled) chUploadEnabled.checked = !!data.channels_upload_enabled;
        if (chUploadUrl) chUploadUrl.value = data.channels_upload_url || '';
        if (cosTokenApiUrl) cosTokenApiUrl.value = data.cos_token_api_url || '';
        if (cosSecretId) cosSecretId.value = data.cos_secret_id || '';
        if (cosSecretKey) cosSecretKey.value = data.cos_secret_key || '';
        if (cosRegion) cosRegion.value = data.cos_region || '';
        if (cosBucket) cosBucket.value = data.cos_bucket || '';
        if (cosPrefix) cosPrefix.value = data.cos_prefix !== undefined ? data.cos_prefix : 'channels/';
        if (cosCdsDomain) cosCdsDomain.value = data.cos_cds_domain || '';
        if (chDeviceId) chDeviceId.value = data.channels_device_id || '视频号_caiji2';

        const xhsUploadEnabled = document.getElementById('setting-xhs-upload-enabled');
        const xhsUploadUrl = document.getElementById('setting-xhs-upload-url');
        const xhsDeviceId = document.getElementById('setting-xhs-device-id');
        const xhsCosPrefix = document.getElementById('setting-xhs-cos-prefix');
        if (xhsUploadEnabled) xhsUploadEnabled.checked = !!data.xhs_upload_enabled;
        if (xhsUploadUrl) xhsUploadUrl.value = data.xhs_upload_url || '';
        if (xhsDeviceId) xhsDeviceId.value = data.xhs_device_id || '小红书_caiji100';
        if (xhsCosPrefix) xhsCosPrefix.value = data.xhs_cos_prefix !== undefined ? data.xhs_cos_prefix : 'channels/';

        this.renderRssScheduleRows();
        this.toggleRssSchedules(true);
        this.toggleRssUpload(true);
        this.toggleXhsUpload(true);
        this.syncRssEndMinute();
    },

    formatRssIntervalOption(minutes) {
        const m = Math.max(1, parseInt(minutes, 10) || 60);
        const jitter = Math.max(1, Math.round(m * 0.25));
        const min = Math.max(1, m - jitter);
        const max = m + jitter;
        const fmtDur = (v) => {
            if (v < 60) return `${v} 分钟`;
            const h = v / 60;
            return `${Number.isInteger(h) ? h : Number(h.toFixed(1))} 小时`;
        };
        const range = max <= 180 ? `约 ${min}-${max} 分钟随机` : `约 ${fmtDur(min)} - ${fmtDur(max)} 随机`;
        const prefix = m <= 15 ? '⚡ ' : '';
        return `${prefix}每 ${fmtDur(m)} (${range})`;
    },

    syncRssSchedulesFromDom() {
        const container = document.getElementById('setting-rss-schedule-rows');
        if (!container) return;
        const rows = container.querySelectorAll('.setting-rss-schedule-row');
        if (!rows.length) return;
        this.rssIntervalSchedules = Array.from(rows).map(row => ({
            start: row.querySelector('.setting-rss-rule-start')?.value || '08:00',
            end: row.querySelector('.setting-rss-rule-end')?.value || '22:00',
            interval_minutes: parseInt(row.querySelector('.setting-rss-rule-interval')?.value, 10) || 60,
        }));
    },

    renderRssScheduleRows() {
        const container = document.getElementById('setting-rss-schedule-rows');
        if (!container) return;
        if (!this.rssIntervalSchedules.length) {
            container.innerHTML = '<div style="font-size: 0.8rem; color: var(--text-muted);">暂无时间段，点击下方添加或使用快捷模板</div>';
            return;
        }
        const baseOptions = [5, 10, 15, 30, 60, 120, 180, 240, 360, 720, 1440];
        container.innerHTML = this.rssIntervalSchedules.map((rule, idx) => {
            const val = parseInt(rule.interval_minutes, 10) || 60;
            const opts = (baseOptions.includes(val) ? baseOptions : [...baseOptions, val].sort((a, b) => a - b))
                .map(m => `<option value="${m}" ${m === val ? 'selected' : ''}>${this.formatRssIntervalOption(m)}</option>`)
                .join('');
            const startVal = String(rule.start || '08:00').replace(/"/g, '&quot;');
            const endVal = String(rule.end || '22:00').replace(/"/g, '&quot;');
            return `
                <div class="setting-rss-schedule-row" style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                    <input type="time" class="form-input setting-rss-rule-start" value="${startVal}" style="width: 112px; padding: 4px 8px; font-size: 0.84rem;" />
                    <span style="color: var(--text-muted); font-size: 0.84rem;">至</span>
                    <input type="time" class="form-input setting-rss-rule-end" value="${endVal}" style="width: 112px; padding: 4px 8px; font-size: 0.84rem;" />
                    <select class="form-input setting-rss-rule-interval" style="flex: 1; min-width: 165px; padding: 4px 8px; font-size: 0.84rem;">
                        ${opts}
                    </select>
                    <button type="button" class="btn btn-secondary btn-sm" style="padding: 4px 8px; font-size: 0.78rem;" onclick="SettingsPage.removeRssScheduleRow(${idx})" title="删除该时间段">✕</button>
                </div>
            `;
        }).join('');
    },

    _setCollapsibleOpen(panel, open, immediate = false) {
        if (!panel) return;
        if (immediate) {
            panel.classList.add('no-transition');
            panel.classList.toggle('is-open', !!open);
            void panel.offsetHeight;
            panel.classList.remove('no-transition');
        } else {
            panel.classList.toggle('is-open', !!open);
        }
    },

    toggleRssSchedules(immediate = false) {
        const enabledEl = document.getElementById('setting-rss-schedules-enabled');
        const panel = document.getElementById('setting-rss-schedules-panel');
        if (!panel) return;
        const checked = !!(enabledEl && enabledEl.checked);
        if (checked && this.rssIntervalSchedules.length === 0) {
            this.rssIntervalSchedules = [
                { start: '08:00', end: '22:00', interval_minutes: 15 },
                { start: '22:00', end: '08:00', interval_minutes: 120 },
            ];
            this.renderRssScheduleRows();
        }
        this._setCollapsibleOpen(panel, checked, immediate);
    },

    addRssScheduleRow() {
        this.syncRssSchedulesFromDom();
        if (this.rssIntervalSchedules.length >= 12) {
            Toast.warning('最多支持配置 12 个时间段');
            return;
        }
        this.rssIntervalSchedules.push({ start: '08:00', end: '22:00', interval_minutes: 30 });
        this.renderRssScheduleRows();
    },

    removeRssScheduleRow(idx) {
        this.syncRssSchedulesFromDom();
        if (idx >= 0 && idx < this.rssIntervalSchedules.length) {
            this.rssIntervalSchedules.splice(idx, 1);
            this.renderRssScheduleRows();
        }
    },

    applyRssSchedulePreset(type) {
        if (type === 'work_hours') {
            this.rssIntervalSchedules = [
                { start: '09:00', end: '18:00', interval_minutes: 10 },
                { start: '18:00', end: '09:00', interval_minutes: 120 },
            ];
        } else {
            this.rssIntervalSchedules = [
                { start: '08:00', end: '22:00', interval_minutes: 15 },
                { start: '22:00', end: '08:00', interval_minutes: 120 },
            ];
        }
        this.renderRssScheduleRows();
    },

    collectRssSchedules() {
        this.syncRssSchedulesFromDom();
        return this.rssIntervalSchedules.map(r => ({
            start: r.start,
            end: r.end,
            interval_minutes: Math.max(1, parseInt(r.interval_minutes, 10) || 60),
        }));
    },

    toggleRssUpload(immediate = false) {
        const rssUploadEnabled = document.getElementById('setting-rss-upload-enabled');
        const panel = document.getElementById('setting-rss-upload-panel');
        if (!panel) return;
        this._setCollapsibleOpen(panel, !!(rssUploadEnabled && rssUploadEnabled.checked), immediate);
    },

    toggleXhsUpload(immediate = false) {
        const xhsUploadEnabled = document.getElementById('setting-xhs-upload-enabled');
        const panel = document.getElementById('setting-xhs-upload-panel');
        if (!panel) return;
        this._setCollapsibleOpen(panel, !!(xhsUploadEnabled && xhsUploadEnabled.checked), immediate);
    },


    syncRssEndMinute() {
        const rssEndHour = document.getElementById('setting-rss-end-hour');
        const rssEndMinute = document.getElementById('setting-rss-end-minute');
        if (!rssEndHour || !rssEndMinute) return;

        if (parseInt(rssEndHour.value) === 24) {
            rssEndMinute.value = '0';
            rssEndMinute.disabled = true;
        } else {
            rssEndMinute.disabled = false;
        }
    },



    async saveSettings() {
        const dirInput = document.getElementById('setting-download-dir');
        const concurrentInput = document.getElementById('setting-concurrent');
        const saveImagesCheck = document.getElementById('setting-save-images');
        const saveVideosCheck = document.getElementById('setting-save-videos');
        const delayInput = document.getElementById('setting-delay');
        const pageSizeInput = document.getElementById('setting-page-size');
        const maxArticlesInput = document.getElementById('setting-max-articles');
        const maxRetriesInput = document.getElementById('setting-max-retries');
        const chWorkerInput = document.getElementById('setting-channels-worker');
        const deviceIdInput = document.getElementById('setting-device-id');
        const rssStartHour = document.getElementById('setting-rss-start-hour');
        const rssStartMinute = document.getElementById('setting-rss-start-minute');
        const rssEndHour = document.getElementById('setting-rss-end-hour');
        const rssEndMinute = document.getElementById('setting-rss-end-minute');
        const rssSchedulesEnabled = document.getElementById('setting-rss-schedules-enabled');
        const rssUploadEnabled = document.getElementById('setting-rss-upload-enabled');
        const rssUploadUrl = document.getElementById('setting-rss-upload-url');
        
        const biliQuality = document.getElementById('setting-bili-quality');
        const biliDanmaku = document.getElementById('setting-bili-danmaku');
        const biliSubtitle = document.getElementById('setting-bili-subtitle');

        const request_delay = parseFloat(delayInput.value);
        if (isNaN(request_delay) || request_delay < 0.2 || request_delay > 5.0) {
            Toast.error('请求延迟必须在 0.2 到 5.0 秒之间');
            return;
        }

        const settings = {
            ...this.settings,
            download_dir: dirInput.value.trim(),
            concurrent_downloads: parseInt(concurrentInput.value) || 1,
            auto_save_images: saveImagesCheck.checked,
            auto_save_videos: saveVideosCheck.checked,
            request_delay: request_delay,
            page_size: parseInt(pageSizeInput.value) || 10,
            max_articles: parseInt(maxArticlesInput.value) || 50,
            max_retries: parseInt(maxRetriesInput.value) || 3,
            custom_channels_worker: chWorkerInput ? chWorkerInput.value.trim() : '',
            channels_filename_template: document.getElementById('setting-channels-template')?.value.trim() || '',
            channels_download_concurrency: Math.max(1, Math.min(4, parseInt(document.getElementById('setting-channels-concurrency')?.value, 10) || 2)),
            channels_download_retries: Math.max(0, Math.min(6, parseInt(document.getElementById('setting-channels-retries')?.value, 10) || 0)),
            channels_browse_capture: document.getElementById('setting-channels-browse-capture')?.checked !== false,
            device_id: deviceIdInput ? (deviceIdInput.value.trim() || '公众号_caiji100') : '公众号_caiji100',
            rss_start_hour: rssStartHour ? parseInt(rssStartHour.value) : 0,
            rss_start_minute: rssStartMinute ? parseInt(rssStartMinute.value) : 0,
            rss_end_hour: rssEndHour ? parseInt(rssEndHour.value) : 24,
            rss_end_minute: rssEndMinute && !rssEndMinute.disabled ? parseInt(rssEndMinute.value) : 0,
            rss_interval_schedules_enabled: rssSchedulesEnabled ? rssSchedulesEnabled.checked : false,
            rss_interval_schedules: this.collectRssSchedules(),
            rss_upload_enabled: rssUploadEnabled ? rssUploadEnabled.checked : false,
            rss_upload_url: rssUploadUrl ? rssUploadUrl.value.trim() : '',
            bili_video_quality: biliQuality ? biliQuality.value : '1080p',
            bili_download_danmaku: biliDanmaku ? biliDanmaku.checked : true,
            bili_download_subtitle: biliSubtitle ? biliSubtitle.checked : true,
            channels_auto_harvest_enabled: (() => { const el = document.getElementById('setting-channels-auto-harvest'); return el ? el.checked : false; })(),
            channels_harvest_interval_hours: (() => { const el = document.getElementById('setting-channels-harvest-interval'); return el ? parseInt(el.value) : 6; })(),
            channels_harvest_window_start_hour: (() => { const el = document.getElementById('setting-channels-harvest-start'); return el ? parseInt(el.value) : 8; })(),
            channels_harvest_window_end_hour: (() => { const el = document.getElementById('setting-channels-harvest-end'); return el ? parseInt(el.value) : 24; })(),
            channels_harvest_max_per_author: (() => { const el = document.getElementById('setting-channels-harvest-max'); const v = el ? parseInt(el.value) : 30; return (isNaN(v) || v < 0) ? 30 : v; })(),
            channels_harvest_session_cap: (() => { const el = document.getElementById('setting-channels-harvest-session-cap'); const v = el ? parseInt(el.value) : 0; return (isNaN(v) || v < 0) ? 0 : v; })(),
            channels_upload_enabled: (() => { const el = document.getElementById('setting-channels-upload-enabled'); return el ? el.checked : false; })(),
            channels_upload_url: (() => { const el = document.getElementById('setting-channels-upload-url'); return el ? el.value.trim() : ''; })(),
            cos_token_api_url: (() => { const el = document.getElementById('setting-cos-token-api-url'); return el ? el.value.trim() : ''; })(),
            cos_secret_id: (() => { const el = document.getElementById('setting-cos-secret-id'); return el ? el.value.trim() : ''; })(),
            cos_secret_key: (() => { const el = document.getElementById('setting-cos-secret-key'); return el ? el.value.trim() : ''; })(),
            cos_region: (() => { const el = document.getElementById('setting-cos-region'); return el ? el.value.trim() : ''; })(),
            cos_bucket: (() => { const el = document.getElementById('setting-cos-bucket'); return el ? el.value.trim() : ''; })(),
            cos_prefix: (() => { const el = document.getElementById('setting-cos-prefix'); return el ? el.value.trim() : 'channels/'; })(),
            cos_cds_domain: (() => { const el = document.getElementById('setting-cos-cds-domain'); return el ? el.value.trim() : ''; })(),
            channels_device_id: (() => { const el = document.getElementById('setting-channels-device-id'); return el ? (el.value.trim() || '视频号_caiji2') : '视频号_caiji2'; })(),
            xhs_upload_enabled: (() => { const el = document.getElementById('setting-xhs-upload-enabled'); return el ? el.checked : false; })(),
            xhs_upload_url: (() => { const el = document.getElementById('setting-xhs-upload-url'); return el ? el.value.trim() : ''; })(),
            xhs_device_id: (() => { const el = document.getElementById('setting-xhs-device-id'); return el ? (el.value.trim() || '小红书_caiji100') : '小红书_caiji100'; })(),
            xhs_cos_prefix: (() => { const el = document.getElementById('setting-xhs-cos-prefix'); return el ? el.value.trim() : 'channels/'; })(),
        };

        try {
            await API.settings.save(settings);
            Toast.success('设置已保存');
            this.settings = settings;
        } catch (err) {
            // Error handled by API wrapper
        }
    },

    async exportBackup() {
        try {
            const data = await API.settings.exportBackup();
            const jsonStr = JSON.stringify(data, null, 2);
            const blob = new Blob([jsonStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const dateStr = new Date().toISOString().slice(0, 10);
            a.download = `wechat_mp_tools_backup_${dateStr}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            Toast.success('配置与收藏公众号导出备份成功！');
        } catch (err) {
            Toast.error('导出备份失败: ' + (err.message || err));
        }
    },

    async importBackup(event) {
        const file = event.target.files && event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const data = JSON.parse(e.target.result);
                if (!data || typeof data !== 'object') {
                    throw new Error('无效的备份 JSON 文件');
                }
                Modal.confirm('确认导入恢复备份', '导入备份将覆盖当前的系统采集配置和收藏公众号列表，是否继续？', async () => {
                    try {
                        const res = await API.settings.importBackup(data);
                        Toast.success('备份恢复成功！已导入 ' + (res.imported_count || 0) + ' 项配置/数据');
                        await this.loadSettings();
                    } catch (err) {
                        Toast.error('恢复备份失败: ' + (err.message || err));
                    }
                });
            } catch (err) {
                Toast.error('读取备份文件失败: ' + (err.message || err));
            } finally {
                event.target.value = '';
            }
        };
        reader.readAsText(file);
    },

    async openDataFolder() {
        try {
            const res = await API.settings.openDataFolder();
            Toast.info('已打开数据缓存目录');
        } catch (err) {
            Toast.error('打开数据目录失败: ' + (err.message || err));
        }
    },

    async showChannelsUploadLog() {
        Modal.open({
            title: '📋 视频号上传日志',
            content: `<div id="channels-upload-log-body" style="max-height: 60vh; overflow-y: auto; font-size: 0.85rem;">
                <div style="color: var(--text-muted); text-align: center; padding: 20px;">加载中...</div>
            </div>`,
            footer: '<button class="btn btn-secondary" onclick="Modal.close()" style="width: 100%;">关闭</button>'
        });

        const body = document.getElementById('channels-upload-log-body');
        try {
            const log = await API.channels.getUploadLog(200);
            if (!log || log.length === 0) {
                body.innerHTML = '<div style="color: var(--text-muted); text-align: center; padding: 20px;">暂无上传日志</div>';
                return;
            }
            const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
            body.innerHTML = log.map(r => {
                const t = r.ts ? new Date(r.ts).toLocaleString('zh-CN', { hour12: false }) : '';
                let line = '';
                if (r.event === 'start') {
                    line = `<span style="color: var(--text-primary); font-weight: 600;">▶ 开始上传流程</span>，待上传 ${r.pending} 个`;
                } else if (r.event === 'item') {
                    line = r.cos_ok
                        ? `<span style="color: var(--primary);">✓ COS成功</span> ${esc(r.title || r.feedId)}<br><a href="${esc(r.cos_url)}" target="_blank" style="font-size: 0.78rem; color: var(--text-muted); word-break: break-all;">${esc(r.cos_url)}</a>`
                        : `<span style="color: var(--error);">✗ COS失败</span> ${esc(r.title || r.feedId)}<br><span style="font-size: 0.78rem; color: var(--error); word-break: break-all;">原因: ${esc(r.error || '未知')}（将随下批采集重试）</span>`;
                } else if (r.event === 'server_post') {
                    const batchTag = r.total_batches ? `[第${r.batch}/${r.total_batches}批] ` : '';
                    if (r.ok === true) line = `<span style="color: var(--primary); font-weight: 600;">✓ ${batchTag}服务器接收成功</span>，${r.records} 条`;
                    else if (r.ok === false) line = `<span style="color: var(--error); font-weight: 600;">✗ ${batchTag}服务器POST失败</span>（${r.records} 条待下次重试）<br><span style="font-size: 0.78rem; color: var(--error);">原因: ${esc(r.error || '未知')}</span>`;
                    else line = `<span style="color: var(--text-muted);">— 无COS成功视频，跳过服务器上传</span>`;
                } else if (r.event === 'done') {
                    line = `<span style="color: var(--text-primary); font-weight: 600;">■ 流程结束</span>：处理 ${r.processed} 个，成功 ${r.uploaded} 个${r.cos_fail ? `，COS失败 ${r.cos_fail} 个` : ''}`;
                } else if (r.event === 'batch') {
                    line = `第 ${r.idx}/${r.total_batches} 批：COS成功 ${r.cos_ok} 个，服务器 ${r.server_ok === true ? '✓成功' : r.server_ok === false ? '✗失败' : '未提交'}`;
                } else {
                    line = esc(JSON.stringify(r));
                }
                return `<div style="padding: 8px 4px; border-bottom: 1px solid var(--border-color); line-height: 1.5;">
                    <span style="color: var(--text-muted); font-size: 0.75rem; display: block;">${t}</span>${line}
                </div>`;
            }).join('');
        } catch (err) {
            body.innerHTML = `<div style="color: var(--error); text-align: center; padding: 20px;">加载日志失败: ${err.message}</div>`;
        }
    },



    async resetDefaults() {
        Modal.confirm('恢复默认设置', '确定要将所有配置项恢复为系统默认吗？', async () => {
            const defaults = {
                download_dir: '',
                page_size: 10,
                max_articles: 50,
                max_retries: 3,
                request_delay: 0.8,
                concurrent_downloads: 1,
                auto_save_images: true,
                auto_save_videos: true,
                device_id: '公众号_caiji100',
                rss_start_hour: 0,
                rss_start_minute: 0,
                rss_end_hour: 24,
                rss_end_minute: 0,
                rss_interval_schedules_enabled: false,
                rss_interval_schedules: [],
                rss_upload_enabled: false,
                rss_upload_url: '',
                channels_filename_template: '',
                channels_download_concurrency: 2,
                channels_download_retries: 3,
                channels_browse_capture: true,
                bili_video_quality: '1080p',
                bili_download_danmaku: true,
                bili_download_subtitle: true,
                channels_auto_harvest_enabled: false,
                channels_harvest_interval_hours: 6,
                channels_harvest_window_start_hour: 8,
                channels_harvest_window_end_hour: 24,
                channels_harvest_max_per_author: 30,
                channels_harvest_session_cap: 0,
                channels_upload_enabled: false,
                channels_upload_url: '',
                cos_token_api_url: '',
                cos_secret_id: '',
                cos_secret_key: '',
                cos_region: '',
                cos_bucket: '',
                cos_prefix: 'channels/',
                cos_cds_domain: '',
                channels_device_id: '视频号_caiji2',
            };
            try {
                await API.settings.save(defaults);
                Toast.success('设置已重置为默认值');
                await this.loadSettings();
            } catch (err) {
                // error handled
            }
        });
    },
};
