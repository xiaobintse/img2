import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowUpRight,
  Check,
  Copy,
  Eye,
  Search,
  WandSparkles,
  X,
  ImageIcon
} from 'lucide-react';
import './styles.css';

const fallbackRepoUrl = 'https://github.com/xiaobintse/img2';

const copy = {
  zh: {
    brand: 'GPT-Image2 画廊',
    search: '搜索案例、提示词...',
    category: '分类',
    all: '全部',
    matching: '个匹配案例',
    copied: '已复制',
    copyPrompt: '复制 Prompt',
    viewDetails: '详情',
    closePreview: '关闭预览'
  }
};

const labelMap = {
  zh: {
    'Architecture & Spaces': '建筑与空间',
    'Brand & Logos': '品牌与标志',
    'Characters & People': '人物与角色',
    'Charts & Infographics': '图表与信息可视化',
    'Documents & Publishing': '文档与出版物',
    'History & Classical Themes': '历史与古风题材',
    'Illustration & Art': '插画与艺术',
    'Photography & Realism': '摄影与写实',
    'Posters & Typography': '海报与排版',
    'Products & E-commerce': '商品与电商',
    'Scenes & Storytelling': '场景与叙事',
    'UI & Interfaces': 'UI 与界面'
  }
};

function cx(...classes) { return classes.filter(Boolean).join(' '); }

async function copyToClipboard(text) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const el = document.createElement('textarea');
    el.value = text;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
  }
}

function App() {
  const [siteData, setSiteData] = useState(null);
  const [language] = useState('zh');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [preview, setPreview] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const t = copy[language];

  useEffect(() => {
    fetch('/cases.json')
      .then(r => r.json())
      .then(d => setSiteData(d));
  }, []);

  const handleCopy = async (text, id) => {
    await copyToClipboard(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const filteredCases = useMemo(() => {
    if (!siteData) return [];
    return siteData.cases.filter(item => 
      (category === 'All' || item.category === category) &&
      (!query || item.title.toLowerCase().includes(query.toLowerCase()) || item.prompt.toLowerCase().includes(query.toLowerCase()))
    );
  }, [siteData, category, query]);

  if (!siteData) return <div className="loadingScreen">正在加载画廊...</div>;

  return (
    <main>
      {/* 顶部导航栏 */}
      <header className="topbar">
        <a className="brand" href="/"><WandSparkles size={21} /> {t.brand}</a>
        <div className="topbarControls">
          <nav></nav>
        </div>
      </header>

      {/* 核心展示区域 (已移除 Hero) */}
      <section className="gallerySection" id="gallery" style={{ marginTop: '20px' }}>
        <div className="sectionHead">
          <div className="searchBox">
            <Search size={18} />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder={t.search} />
          </div>
        </div>

        <div className="filterPanel">
          <div className="filterRow">
            <button className={cx('filterPill', category === 'All' && 'active')} onClick={() => setCategory('All')}>{t.all}</button>
            {siteData.categories.map(c => (
              <button key={c} className={cx('filterPill', category === c && 'active')} onClick={() => setCategory(c)}>
                {labelMap.zh[c] || c}
              </button>
            ))}
          </div>
        </div>

        <div className="resultBar">
            <span>{filteredCases.length} {t.matching}</span>
        </div>

        <div className="caseGrid">
          {filteredCases.map(item => (
            <article className="caseCard" key={item.id}>
              <div className="caseImage" onClick={() => setPreview(item)}>
                <img src={item.image} alt="" loading="lazy" />
              </div>
              <div className="caseBody">
                <h3>{item.title}</h3>
                <div className="cardActions">
                  <button onClick={() => handleCopy(item.prompt, `case-${item.id}`)}>
                    {copiedId === `case-${item.id}` ? <Check size={16} /> : <Copy size={16} />} {copiedId === `case-${item.id}` ? t.copied : t.copyPrompt}
                  </button>
                  <button onClick={() => setPreview(item)}><Eye size={16} /> {t.viewDetails}</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 详情弹窗 */}
      {preview && (
        <div className="previewOverlay" onClick={() => setPreview(null)}>
          <div className="previewDialog" onClick={e => e.stopPropagation()}>
            <button className="previewClose" onClick={() => setPreview(null)}><X size={24} /></button>
            <div className="previewMedia"><img src={preview.image} alt="" /></div>
            <div className="previewContent">
              <h2>{preview.title}</h2>
              <div className="previewSection">
                <textarea readOnly className="promptEditor" value={preview.prompt} style={{ height: '200px' }} />
              </div>
              <div className="previewActions">
                <button className="primaryAction" style={{ width: '100%' }} onClick={() => handleCopy(preview.prompt, 'prev')}>
                  {copiedId === 'prev' ? <Check size={18} /> : <Copy size={18} />} 复制完整提示词
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
