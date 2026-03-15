# 语音识别API演示应用

一个简单的语音识别演示应用，包含前端录音界面和后端API代理。

## 功能特性

✅ 开始录音
✅ 暂停/继续录音
✅ 结束录音
✅ 实时转写结果展示
✅ 最终结果显示
✅ 安全的API凭证管理（后端处理）

## 项目结构

```
.
├── speech-demo.html      # 前端UI界面
├── server.js             # Node.js后端服务器
├── .env                  # API凭证配置（已配置）
├── package.json          # 依赖配置
└── README.md             # 本文件
```

## 快速开始

### 1. 安装依赖

依赖已经安装在 `node_modules` 中，无需重新安装。

如果需要重新安装，运行：
```bash
npm install
```

### 2. 配置API凭证

`.env` 文件已包含你的API凭证：
```
APPID=e83110df
API_KEY=86367c1bb31389942d490959bfc7767a
API_SECRET=YjM3MWQ0YzdkOTI5NGVhZTFmYWY5ZTky
PORT=3000
```

### 3. 启动服务器

```bash
npm start
```

或使用开发模式（自动重启）：
```bash
npm run dev
```

服务器将在 `http://localhost:3000` 启动

### 4. 打开应用

在浏览器中访问：
```
http://localhost:3000/speech-demo.html
```

## 使用说明

1. **开始录音** - 点击"开始录音"按钮，允许浏览器访问麦克风
2. **暂停录音** - 点击"暂停录音"可以暂停，再次点击继续
3. **结束录音** - 点击"结束录音"完成录音并发送到服务器进行转写
4. **查看结果** - 转写完成后在"最终结果"区域显示
5. **清空结果** - 点击"清空结果"重置所有内容

## 重要：配置你的API

`server.js` 中的 `transcribeAudio()` 函数是一个模板，需要根据你的语音识别API进行修改。

### 修改步骤：

1. 打开 `server.js`
2. 找到 `transcribeAudio()` 函数（约第40行）
3. 根据你的API文档修改请求逻辑

### 常见API类型：

**HTTP REST API 示例：**
```javascript
async function transcribeAudio(audioBuffer) {
    const APPID = process.env.APPID;
    const API_KEY = process.env.API_KEY;

    const postData = JSON.stringify({
        appid: APPID,
        audio: audioBuffer.toString('base64'),
        // 其他参数...
    });

    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'api.example.com',
            port: 443,
            path: '/v1/transcribe',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(postData),
                'Authorization': `Bearer ${API_KEY}`
            }
        };

        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => {
                const result = JSON.parse(data);
                resolve(result.text || '无法识别');
            });
        });

        req.on('error', reject);
        req.write(postData);
        req.end();
    });
}
```

**WebSocket API 示例：**
需要使用 `ws` 包，并实现WebSocket连接逻辑。

## 技术栈

- **前端**: HTML5 + JavaScript + Web Audio API
- **后端**: Node.js + Express
- **音频处理**: MediaRecorder API
- **环境管理**: dotenv

## 浏览器兼容性

- Chrome/Edge 49+
- Firefox 25+
- Safari 14.1+
- 需要HTTPS或localhost才能访问麦克风

## 故障排除

### 问题：无法访问麦克风
**解决**:
- 检查浏览器是否允许麦克风访问
- 确保使用HTTPS或localhost
- 检查系统麦克风权限

### 问题：转写失败
**解决**:
- 检查 `.env` 文件中的API凭证是否正确
- 查看浏览器控制台和服务器日志获取错误信息
- 确保 `server.js` 中的 `transcribeAudio()` 函数已正确配置

### 问题：服务器无法启动
**解决**:
- 确保Node.js已安装：`node --version`
- 确保依赖已安装：`npm install`
- 检查端口3000是否被占用

## 安全建议

✅ **已实现**:
- API凭证存储在 `.env` 文件中（不在代码中）
- 凭证仅在后端使用（不暴露给前端）
- 前端通过后端代理调用API

⚠️ **生产环境建议**:
- 使用环境变量而不是 `.env` 文件
- 添加请求验证和速率限制
- 使用HTTPS
- 添加用户认证
- 记录和监控API调用

## 许可证

MIT
