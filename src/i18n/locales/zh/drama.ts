export default {
  tab: 'AI短剧', title: 'AI短剧', subtitle: '把脑海里的故事，变成眼前的画面。',
  prompt: '视频文案', placeholder: '描述人物、场景和动作。例如：雨后的街角，一位穿着米色风衣的女孩撑伞回头，路灯倒映在积水里，镜头缓缓靠近。',
  sound: '声音 / 对白（选填）', soundPlaceholder: '例如：轻柔的雨声、脚步踩水声。女孩轻声说：“你终于来了。”',
  aspect: '画面比例', portrait: '竖屏', landscape: '横屏', duration: '视频时长', seconds: '约 {{count}} 秒',
  generate: '生成视频', generating: '正在生成', cancel: '取消', retry: '重新生成', download: '下载视频',
  empty: '生成的视频会显示在这里', waiting: '正在排队或生成，请稍候…', waitingHint: '免费服务可能需要几分钟，完成后会自动显示。',
  preview: '视频预览', ready: '生成完成', clear: '清空', promptShort: '请至少输入 4 个字，描述你想生成的画面。',
  free: 'AI Image Video · 免费模型', quota: '需配置 AI Image Video API Key，调用受平台并发限制；不保证生成声音。', source: '接口来源',
  examples: '试试', exampleNames: ['雨夜街角', '海边日落', '未来城市'],
  examplePrompts: [
    '雨后的街角，一位穿着米色风衣的女孩撑着透明雨伞回头看，暖黄色路灯倒映在积水里，镜头从中景缓缓靠近，写实电影画面。',
    '傍晚的海边，一只金毛犬追着浪花奔跑，夕阳把海面染成金色，镜头平稳跟随，温暖自然的画面。',
    '夜晚的未来城市，一辆有轨电车缓缓驶过霓虹街道，行人穿过湿润的斑马线，镜头轻轻向右移动，电影感写实画面。'
  ],
  errorTitle: '这次没有生成成功', keepResult: '已保留上一次生成的视频。', session: '视频仅保留在当前页面，请及时下载。',
  errors: {
    MISSING_API_KEY: '请先在服务端配置 VITE_AI_IMAGE_VIDEO_API_KEY，再生成视频。',
    INVALID_API_KEY: 'AI Image Video API Key 无效或没有调用权限，请检查服务端配置。',
    PROVIDER_LIMIT: 'AI Image Video 请求频率或并发受限，请稍后再试。',
    PROVIDER_ERROR: 'AI Image Video 接口请求失败，请检查账户状态或稍后重试。',
    GENERATION_FAILED: 'AI Image Video 视频生成失败，请修改文案后重试。',
    GENERATION_TIMEOUT: '视频生成等待超过 15 分钟，请到 AI Image Video 控制台查看任务，避免重复提交。',
    INVALID_INPUT: '请输入 4 至 512 个字符的视频文案。',
    INVALID_MEDIA_RESPONSE: '接口未返回有效的视频，请重新生成。',
    NETWORK_ERROR: '连接失败，请检查网络后重试。',
    DECODE_ERROR: '浏览器无法播放这段视频，可以下载后使用本地播放器打开。'
  }
}
