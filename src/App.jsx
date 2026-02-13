import React, { useEffect, useMemo, useState, useCallback } from 'react';
import DOMPurify from 'dompurify';
import Toolbar from './components/Toolbar';
import Editor from './components/Editor';
import StatusBar from './components/StatusBar';
import { parseOpenedFile, serializeDocument, defaultDocument } from './utils/fileHandler';
import { startAutosave, saveCrashRecovery, loadCrashRecovery, clearCrashRecovery } from './utils/autosave';
import { exportDocx, exportPdf } from './utils/docxExporter';
import { checkGrammar } from './utils/grammarCheck';

const stripHtml = (html) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const App = () => {
  const [doc, setDoc] = useState(defaultDocument);
  const [filePath, setFilePath] = useState('');
  const [grammarEnabled, setGrammarEnabled] = useState(true);
  const [grammarIssues, setGrammarIssues] = useState([]);
  const [quillRef, setQuillRef] = useState(null);

  const plainText = useMemo(() => stripHtml(doc.content), [doc.content]);
  const wordCount = useMemo(() => (plainText ? plainText.split(' ').length : 0), [plainText]);

  const saveDocument = useCallback(async (customPath = filePath) => {
    const payload = serializeDocument(doc);
    const result = await window.manjaWordAPI.saveFile({ filePath: customPath, content: payload });
    if (!result.canceled) {
      setFilePath(result.filePath);
      clearCrashRecovery();
    }
  }, [doc, filePath]);

  const runGrammarCheck = useCallback(async () => {
    if (!grammarEnabled || !plainText) {
      setGrammarIssues([]);
      return;
    }

    try {
      const matches = await checkGrammar(plainText);
      setGrammarIssues(matches);
    } catch {
      setGrammarIssues([]);
    }
  }, [grammarEnabled, plainText]);

  useEffect(() => {
    const recovery = loadCrashRecovery();
    if (recovery && window.confirm('Crash recovery found. Restore unsaved document?')) {
      setDoc(recovery.doc || defaultDocument);
      setFilePath(recovery.filePath || '');
    }
  }, []);

  useEffect(() => {
    saveCrashRecovery({ doc, filePath, savedAt: Date.now() });
  }, [doc, filePath]);

  useEffect(() => {
    const stop = startAutosave(async () => {
      try {
        await saveDocument(filePath || undefined);
      } catch {
        // Best-effort autosave.
      }
    });
    return stop;
  }, [saveDocument, filePath]);

  useEffect(() => {
    const timer = setTimeout(() => {
      runGrammarCheck();
    }, 600);
    return () => clearTimeout(timer);
  }, [runGrammarCheck]);

  const onOpen = async () => {
    const result = await window.manjaWordAPI.openFile();
    if (result.canceled) return;

    try {
      const opened = parseOpenedFile(result.content, result.filePath);
      setDoc(opened);
      setFilePath(result.filePath);
    } catch {
      alert('Unable to open this file. Unsupported format.');
    }
  };

  const onSave = async () => saveDocument(filePath || undefined);

  const onExportDocx = async () => {
    await exportDocx(plainText);
  };

  const onExportPdf = async () => {
    await exportPdf(DOMPurify.sanitize(doc.content));
  };

  const onExportTxt = async () => {
    await window.manjaWordAPI.saveFile({
      filePath: '',
      content: plainText
    });
  };

  const onUndo = () => quillRef?.history?.undo();
  const onRedo = () => quillRef?.history?.redo();

  return (
    <div className={`app ${doc.theme}`}>
      <Toolbar
        onOpen={onOpen}
        onSave={onSave}
        onExportDocx={onExportDocx}
        onExportPdf={onExportPdf}
        onExportTxt={onExportTxt}
        grammarEnabled={grammarEnabled}
        setGrammarEnabled={setGrammarEnabled}
        theme={doc.theme}
        setTheme={(theme) => setDoc((prev) => ({ ...prev, theme }))}
        lineSpacing={doc.lineSpacing}
        setLineSpacing={(lineSpacing) => setDoc((prev) => ({ ...prev, lineSpacing }))}
        margins={doc.margins}
        setMargins={(margins) => setDoc((prev) => ({ ...prev, margins }))}
        onUndo={onUndo}
        onRedo={onRedo}
      />
      <Editor
        value={doc.content}
        onChange={(value) => setDoc((prev) => ({ ...prev, content: value }))}
        lineSpacing={doc.lineSpacing}
        margins={doc.margins}
        setQuillRef={setQuillRef}
      />
      <StatusBar
        wordCount={wordCount}
        grammarEnabled={grammarEnabled}
        grammarIssues={grammarIssues.length}
        filePath={filePath}
      />
    </div>
  );
};

export default App;
