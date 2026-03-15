import { useState } from 'react';
import { TranslationProvider, useTranslation } from './TranslationContext';
import { TranslationLog } from './types';
import './App.css';

// ── Header ─────────────────────────────────────────────────────────────────
function Header() {
  return (
    <div className="header">
      <div className="header-logo">
        <div className="logo-circle">译</div>
        <div className="logo-text">
          <h1>储氏大帮手 · 小翻子</h1>
          <p className="subtitle">英汉翻译助手</p>
        </div>
      </div>
      <div className="puppy-container">
        {[0, 1, 2, 3, 4].map((i) => (
          <img key={i} src="/puppy.svg" className="puppy-icon" style={{ animationDelay: `${i * 0.15}s` }} alt="puppy" />
        ))}
      </div>
      <div className="status-badge">
        <span className="status-dot" />
        <span>在线翻译</span>
      </div>
    </div>
  );
}

// ── InputPanel ─────────────────────────────────────────────────────────────
function InputPanel() {
  const { state, translate } = useTranslation();
  const [input, setInput] = useState('');

  const handleTranslate = () => {
    if (!input.trim() || state.isTranslating) return;
    translate(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleTranslate();
    }
  };

  return (
    <div className="panel input-panel">
      <h2 className="panel-title">输入英文</h2>
      <textarea
        className="input-area"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="请输入英文句子或段落…（Enter 翻译，Shift+Enter 换行）"
        rows={5}
      />
      <button
        className="translate-btn"
        onClick={handleTranslate}
        disabled={state.isTranslating || !input.trim()}
      >
        {state.isTranslating ? '翻译中…' : '翻 译'}
      </button>
      <div className="hint-card">
        <span>💡</span>
        <span>支持单词与句子翻译，自动查询词性释义</span>
      </div>
    </div>
  );
}

// ── ResultArea ─────────────────────────────────────────────────────────────
function ResultArea() {
  const { state } = useTranslation();

  if (!state.currentTranslation && state.currentWords.length === 0) {
    return (
      <div className="panel result-panel">
        <h2 className="panel-title">翻译结果</h2>
        <p className="empty-hint">翻译结果将显示在这里</p>
      </div>
    );
  }

  return (
    <div className="panel result-panel">
      {state.currentTranslation && (
        <div className="result-section">
          <h2 className="panel-title">句子翻译</h2>
          <p className="sentence-result">{state.currentTranslation}</p>
        </div>
      )}
      {state.currentWords.length > 0 && (
        <div className="result-section">
          <h2 className="panel-title">单词释义</h2>
          <div className="word-list">
            {state.currentWords.map((w, i) => (
              <div key={i} className={`word-item ${w.found ? '' : 'not-found'}`}>
                <span className="word">{w.word}</span>
                <span className="meaning">{w.meaning}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── LogPanel ───────────────────────────────────────────────────────────────
function LogPanel() {
  const { state, dispatch, loadLog } = useTranslation();

  return (
    <div className="panel log-panel">
      <div className="log-header">
        <h2 className="panel-title">历史记录 ({state.logs.length})</h2>
        {state.logs.length > 0 && (
          <button
            className="clear-btn"
            onClick={() => {
              if (window.confirm(`确定清空全部 ${state.logs.length} 条历史记录？`)) {
                dispatch({ type: 'CLEAR_LOGS' });
              }
            }}
          >
            清空全部
          </button>
        )}
      </div>
      <div className="search-box">
        <span>🔍</span>
        <span className="search-placeholder">搜索记录...</span>
      </div>
      {state.logs.length === 0 ? (
        <p className="empty-hint">暂无历史记录</p>
      ) : (
        <div className="log-list">
          {state.logs.map((log) => (
            <div key={log.id} className="log-item">
              <div className="log-content" onClick={() => loadLog(log)}>
                <p className="log-original">{log.original}</p>
                <p className="log-translation">{log.translation}</p>
                <span className="log-time">{log.time}</span>
              </div>
              <div className="log-actions">
                <button
                  className="edit-btn"
                  onClick={() => dispatch({ type: 'SET_EDITING_LOG', payload: log })}
                >
                  编辑
                </button>
                <button
                  className="delete-btn"
                  onClick={() => dispatch({ type: 'DELETE_LOG', payload: log.id })}
                >
                  删除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── EditModal ──────────────────────────────────────────────────────────────
function EditModal() {
  const { state, dispatch } = useTranslation();
  const log = state.editingLog;
  const [original, setOriginal] = useState('');
  const [translation, setTranslation] = useState('');

  if (!log) return null;

  if (original !== log.original || translation !== log.translation) {
    setOriginal(log.original);
    setTranslation(log.translation);
  }

  const handleSave = () => {
    const updated: TranslationLog = { ...log, original, translation };
    dispatch({ type: 'UPDATE_LOG', payload: updated });
  };

  const close = () => dispatch({ type: 'SET_EDITING_LOG', payload: null });

  return (
    <div className="modal-overlay" onClick={close}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>编辑记录</h2>
        <label>原文</label>
        <textarea value={original} onChange={(e) => setOriginal(e.target.value)} rows={3} />
        <label>译文</label>
        <textarea value={translation} onChange={(e) => setTranslation(e.target.value)} rows={3} />
        <div className="modal-actions">
          <button className="save-btn" onClick={handleSave}>保存</button>
          <button className="cancel-btn" onClick={close}>取消</button>
        </div>
      </div>
    </div>
  );
}

// ── App ────────────────────────────────────────────────────────────────────
function AppContent() {
  return (
    <div className="app">
      <Header />
      <main className="main-content">
        <InputPanel />
        <ResultArea />
        <LogPanel />
      </main>
      <EditModal />
    </div>
  );
}

export default function App() {
  return (
    <TranslationProvider>
      <AppContent />
    </TranslationProvider>
  );
}
