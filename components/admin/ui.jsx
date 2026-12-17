'use client';
import { createContext, useCallback, useContext, useState } from 'react';

const UICtx = createContext(null);
export const useUI = () => useContext(UICtx);

const ApiCtx = createContext(null);
export const ApiProvider = ApiCtx.Provider;
export const useApi = () => useContext(ApiCtx);

export function Modal({ children, onClose, size }) {
  return (
    <div className="modal-bg" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={'modal ' + (size || '')}>{children}</div>
    </div>
  );
}

/** Provides toast() and a promise-based confirm() dialog to the whole admin. */
export function UIProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dlg, setDlg] = useState(null);

  const toast = useCallback((msg, kind) => {
    const id = Math.random();
    setToasts((t) => [...t, { id, msg, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'err' ? 5000 : 2600);
  }, []);
  const confirm = useCallback((title, text, okLabel, danger) => new Promise((res) => setDlg({ title, text, okLabel, danger, res })), []);
  const answer = (v) => { dlg.res(v); setDlg(null); };

  return (
    <UICtx.Provider value={{ toast, confirm }}>
      {children}
      {dlg ? (
        <Modal size="sm" onClose={() => answer(false)}>
          <h2>{dlg.title}</h2><p className="sub">{dlg.text}</p>
          <div className="foot">
            <button className="btn" onClick={() => answer(false)}>Cancel</button>
            <button className={'btn ' + (dlg.danger ? 'danger' : 'primary')} onClick={() => answer(true)}>{dlg.okLabel || 'OK'}</button>
          </div>
        </Modal>
      ) : null}
      <div id="toasts">{toasts.map((t) => <div key={t.id} className={'toast ' + (t.kind || '')}>{t.msg}</div>)}</div>
    </UICtx.Provider>
  );
}
