// ==UserScript==
// @name         豆瓣图片下载器
// @namespace    http://tampermonkey.net/
// @version      3.0
// @description  🎯 鼠标悬停显示下载按钮 | 一键保存高清PNG
// @author       0liuuil0
// @match        *://*.douban.com/*
// @match        *://douban.com/*
// @grant        GM_xmlhttpRequest
// @connect      img1.doubanio.com
// @connect      img2.doubanio.com
// @connect      img3.doubanio.com
// @connect      img4.doubanio.com
// @connect      img5.doubanio.com
// @connect      img6.doubanio.com
// @connect      img7.doubanio.com
// @connect      img8.doubanio.com
// @connect      img9.doubanio.com
// @run-at       document-idle
// ==/UserScript==

(function() {
    'use strict';

    console.log('🎬 豆瓣图片下载器 v3.0 已启动');

    // ==================== 注入样式 ====================
    const style = document.createElement('style');
    style.textContent = `
        /* 图片容器样式 */
        .douban-img-wrapper {
            position: relative !important;
            display: inline-block !important;
            overflow: visible !important;
        }

        /* 悬浮下载按钮 */
        .douban-download-btn {
            position: absolute;
            top: 10px;
            right: 10px;
            z-index: 9999 !important;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            padding: 8px 14px;
            border-radius: 20px;
            cursor: pointer;
            font-size: 13px;
            font-weight: 600;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            box-shadow: 0 4px 15px rgba(102, 126, 234, 0.5);
            opacity: 0;
            transform: translateY(-5px) scale(0.9);
            transition: all 0.25s cubic-bezier(0.68, -0.55, 0.265, 1.55);
            pointer-events: none;
            white-space: nowrap;
            user-select: none;
            display: flex;
            align-items: center;
            gap: 6px;
            backdrop-filter: blur(10px);
        }

        .douban-download-btn svg {
            width: 16px;
            height: 16px;
            fill: currentColor;
        }

        /* 悬停时显示 */
        .douban-img-wrapper:hover .douban-download-btn {
            opacity: 1;
            transform: translateY(0) scale(1);
            pointer-events: auto;
        }

        /* 点击效果 */
        .douban-download-btn:hover {
            background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
            box-shadow: 0 6px 20px rgba(118, 75, 162, 0.6);
            transform: translateY(-2px) scale(1.05) !important;
        }

        .douban-download-btn:active {
            transform: scale(0.95) !important;
        }

        /* 加载动画 */
        .douban-download-btn.loading {
            pointer-events: none;
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
        }

        .douban-download-btn.loading::after {
            content: '';
            width: 14px;
            height: 14px;
            border: 2px solid rgba(255,255,255,0.3);
            border-top-color: white;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
            margin-left: 6px;
        }

        @keyframes spin {
            to { transform: rotate(360deg); }
        }

        /* Toast提示 */
        .douban-toast {
            position: fixed;
            top: 80px;
            right: 24px;
            background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
            color: white;
            padding: 14px 24px;
            border-radius: 12px;
            z-index: 2147483647 !important;
            font-size: 14px;
            font-weight: 500;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            box-shadow: 0 8px 30px rgba(17, 153, 142, 0.4);
            animation: toastSlideIn 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55),
                       toastFadeOut 0.3s ease 2.7s forwards;
            max-width: 360px;
            display: flex;
            align-items: center;
            gap: 10px;
        }

        .douban-toast.error {
            background: linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%);
            box-shadow: 0 8px 30px rgba(238, 90, 36, 0.4);
        }

        @keyframes toastSlideIn {
            from {
                transform: translateX(100%) rotate(-5deg);
                opacity: 0;
            }
            to {
                transform: translateX(0) rotate(0);
                opacity: 1;
            }
        }

        @keyframes toastFadeOut {
            to {
                opacity: 0;
                transform: translateX(50px) scale(0.9);
            }
        }

        /* 全屏遮罩 */
        .douban-overlay {
            position: fixed;
            top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(0, 0, 0, 0.6);
            z-index: 2147483646 !important;
            display: flex;
            align-items: center;
            justify-content: center;
            backdrop-filter: blur(5px);
        }

        .douban-overlay-content {
            background: white;
            padding: 40px 60px;
            border-radius: 16px;
            text-align: center;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            animation: overlayPop 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        }

        .douban-spinner {
            width: 50px;
            height: 50px;
            border: 4px solid #e0e0e0;
            border-top-color: #667eea;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
            margin: 0 auto 16px;
        }

        @keyframes overlayPop {
            from {
                transform: scale(0.8);
                opacity: 0;
            }
            to {
                transform: scale(1);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);

    // ==================== 工具函数 ====================

    // 显示Toast
    function showToast(message, isError = false) {
        const existing = document.querySelector('.douban-toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.className = `douban-toast${isError ? ' error' : ''}`;
        toast.innerHTML = `
            <span>${isError ? '❌' : '✅'}</span>
            <span>${message}</span>
        `;
        document.body.appendChild(toast);

        setTimeout(() => {
            if (toast.parentNode) toast.remove();
        }, 3000);
    }

    // 显示加载遮罩
    function showOverlay() {
        const overlay = document.createElement('div');
        overlay.className = 'douban-overlay';
        overlay.id = 'douban-download-overlay';
        overlay.innerHTML = `
            <div class="douban-overlay-content">
                <div class="douban-spinner"></div>
                <div style="color: #333; font-size: 15px; font-weight: 500;">正在处理图片...</div>
            </div>
        `;
        document.body.appendChild(overlay);
    }

    // 隐藏加载遮罩
    function hideOverlay() {
        const overlay = document.getElementById('douban-download-overlay');
        if (overlay) {
            overlay.style.animation = 'overlayPop 0.2s ease reverse';
            setTimeout(() => overlay.remove(), 200);
        }
    }

    // 判断是否是豆瓣图片
    function isDoubanImage(img) {
        if (!img || img.tagName !== 'IMG') return false;

        const src = img.src || img.dataset.src || img.getAttribute('data-original') || '';
        return src.includes('doubanio.com') &&
               (src.includes('.jpg') || src.includes('.jpeg') || src.includes('.png') || src.includes('.webp'));
    }

    // 解析高清URL
    function getHDUrl(originalSrc) {
        if (!originalSrc) return originalSrc;

        try {
            // 已经是高清链接
            if (originalSrc.includes('/view/photo/l/') || originalSrc.includes('/view/raw/')) {
                return originalSrc;
            }

            // 匹配并转换
            const match = originalSrc.match(/https:\/\/img(\d+)\.doubanio\.com\/.*?\/(p\d+)\.\w+/);

            if (match) {
                const [, domainNum, imageId] = match;
                return `https://img${domainNum}.doubanio.com/view/photo/l/public/${imageId}.jpg`;
            }

            return originalSrc;
        } catch (e) {
            console.warn('解析URL失败:', e);
            return originalSrc;
        }
    }

    // 获取文件名
    function getFilename(url) {
        try {
            const pathname = new URL(url).pathname;
            const filename = pathname.split('/').pop() || `douban_${Date.now()}`;
            return filename.replace(/\.[^.]+$/, '.png');
        } catch {
            return `douban_image_${Date.now()}.png`;
        }
    }

    // ==================== 核心下载功能 ====================

    async function downloadImageAsPNG(imgUrl, btnElement) {
        // 按钮添加loading状态
        if (btnElement) {
            btnElement.classList.add('loading');
            btnElement.disabled = true;
        }

        showOverlay();

        try {
            // 1. 获取图片数据
            const response = await new Promise((resolve, reject) => {
                GM_xmlhttpRequest({
                    method: 'GET',
                    url: imgUrl,
                    responseType: 'blob',
                    headers: {
                        'Referer': 'https://www.douban.com/',
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                    },
                    onload: resolve,
                    onerror: reject,
                    timeout: 30000
                });
            });

            if (response.status !== 200) {
                throw new Error(`HTTP ${response.status}`);
            }

            const blob = response.response;

            // 2. 使用Canvas转换为PNG
            const img = new Image();
            img.crossOrigin = 'anonymous';

            await new Promise((resolve, reject) => {
                img.onload = resolve;
                img.onerror = () => reject(new Error('图片加载失败'));
                img.src = URL.createObjectURL(blob);
            });

            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;

            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);

            // 3. 转换为PNG Blob
            const pngBlob = await new Promise(resolve => {
                canvas.toBlob(resolve, 'image/png', 1.0);
            });

            // 4. 触发下载
            const url = URL.createObjectURL(pngBlob);
            const a = document.createElement('a');
            a.href = url;
            a.download = getFilename(imgUrl);
            a.style.display = 'none';
            document.body.appendChild(a);
            a.click();

            // 清理
            setTimeout(() => {
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                URL.revokeObjectURL(img.src);
            }, 100);

            hideOverlay();
            showToast('图片已保存为PNG格式！');

        } catch (error) {
            hideOverlay();
            console.error('下载失败:', error);
            showToast(`下载失败: ${error.message}`, true);
        } finally {
            // 恢复按钮状态
            if (btnElement) {
                btnElement.classList.remove('loading');
                btnElement.disabled = false;
            }
        }
    }

    // ==================== 创建悬浮按钮 ====================

    function createDownloadButton(img) {
        // 防止重复添加
        if (img.parentElement && img.parentElement.classList.contains('douban-img-wrapper')) {
            return;
        }

        // 包装图片
        const wrapper = document.createElement('div');
        wrapper.className = 'douban-img-wrapper';

        // 保持图片原有样式
        img.parentNode.insertBefore(wrapper, img);
        wrapper.appendChild(img);

        // 创建下载按钮
        const btn = document.createElement('button');
        btn.className = 'douban-download-btn';
        btn.innerHTML = `
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
            </svg>
            <span>下载 PNG</span>
        `;

        // 绑定点击事件
        btn.addEventListener('click', async (e) => {
            e.preventDefault();
            e.stopPropagation();

            const hdUrl = getHDUrl(img.src || img.dataset.src);
            await downloadImageAsPNG(hdUrl, btn);
        });

        wrapper.appendChild(btn);
    }

    // ==================== 扫描页面图片 ====================

    function scanImages() {
        const images = document.querySelectorAll('img');

        images.forEach(img => {
            if (isDoubanImage(img) && !img.dataset.doubanProcessed) {
                img.dataset.doubanProcessed = 'true';

                // 延迟一点创建，避免影响页面性能
                requestAnimationFrame(() => {
                    createDownloadButton(img);
                });
            }
        });
    }

    // ==================== 监听动态内容 ====================

    // 使用MutationObserver监听DOM变化
    const observer = new MutationObserver((mutations) => {
        let shouldScan = false;

        mutations.forEach(mutation => {
            // 新增节点
            mutation.addedNodes.forEach(node => {
                if (node.nodeType === Node.ELEMENT_NODE) {
                    // 如果新增的是img或包含img
                    if (node.tagName === 'IMG' || node.querySelector('img')) {
                        shouldScan = true;
                    }
                }
            });

            // 属性变化（如src更新，用于懒加载）
            if (mutation.type === 'attributes' && mutation.attributeName === 'src') {
                if (mutation.target.tagName === 'IMG') {
                    shouldScan = true;
                }
            }
        });

        if (shouldScan) {
            // 防抖处理
            clearTimeout(observer.timer);
            observer.timer = setTimeout(scanImages, 200);
        }
    });

    // 开始观察
    observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['src', 'data-src']
    });

    // ==================== 初始化 ====================

    // 页面加载完成后首次扫描
    if (document.readyState === 'complete') {
        scanImages();
    } else {
        window.addEventListener('load', () => {
            setTimeout(scanImages, 500);
        });
    }

    // 定期扫描（兜底方案）
    setInterval(scanImages, 3000);

    console.log('✅ 豆瓣图片下载器已就绪！');
    console.log('💡 将鼠标移动到任意豆瓣图片上即可看到下载按钮');

})();
