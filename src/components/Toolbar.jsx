import React from 'react';

const Toolbar = ({
  onOpen,
  onSave,
  onExportDocx,
  onExportPdf,
  onExportTxt,
  grammarEnabled,
  setGrammarEnabled,
  theme,
  setTheme,
  lineSpacing,
  setLineSpacing,
  margins,
  setMargins,
  onUndo,
  onRedo
}) => {
  const applyFormat = (format, value = true) => {
    const quill = window.__manjaQuill;
    if (!quill) return;
    quill.format(format, value, 'user');
  };

  return (
    <div className="toolbar-wrap">
      <div className="menu-row">
        <button onClick={onOpen}>File Open</button>
        <button onClick={onSave}>File Save</button>
        <button onClick={onExportDocx}>Export DOCX</button>
        <button onClick={onExportPdf}>Export PDF</button>
        <button onClick={onExportTxt}>Export TXT</button>
      </div>
      <div className="toolbar-row">
        <button onClick={() => applyFormat('bold')}><b>B</b></button>
        <button onClick={() => applyFormat('italic')}><i>I</i></button>
        <button onClick={() => applyFormat('underline')}><u>U</u></button>

        <select onChange={(e) => applyFormat('font', e.target.value)} defaultValue="sans-serif">
          <option value="sans-serif">Sans</option>
          <option value="serif">Serif</option>
          <option value="monospace">Mono</option>
        </select>

        <select onChange={(e) => applyFormat('size', e.target.value)} defaultValue="normal">
          <option value="small">Small</option>
          <option value="normal">Normal</option>
          <option value="large">Large</option>
          <option value="huge">Huge</option>
        </select>

        <select onChange={(e) => applyFormat('align', e.target.value)} defaultValue="">
          <option value="">Left</option>
          <option value="center">Center</option>
          <option value="right">Right</option>
          <option value="justify">Justify</option>
        </select>

        <select onChange={(e) => applyFormat('header', e.target.value === 'paragraph' ? false : Number(e.target.value))} defaultValue="paragraph">
          <option value="paragraph">Paragraph</option>
          <option value="1">H1</option>
          <option value="2">H2</option>
          <option value="3">H3</option>
          <option value="4">H4</option>
          <option value="5">H5</option>
          <option value="6">H6</option>
        </select>

        <button onClick={() => applyFormat('list', 'ordered')}>1.</button>
        <button onClick={() => applyFormat('list', 'bullet')}>•</button>

        <button onClick={onUndo}>Undo</button>
        <button onClick={onRedo}>Redo</button>

        <select value={lineSpacing} onChange={(e) => setLineSpacing(e.target.value)}>
          <option value="1">Line 1.0</option>
          <option value="1.5">Line 1.5</option>
          <option value="2">Line 2.0</option>
        </select>

        <select value={margins} onChange={(e) => setMargins(e.target.value)}>
          <option value="narrow">Narrow Margins</option>
          <option value="normal">Normal Margins</option>
          <option value="wide">Wide Margins</option>
        </select>

        <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
          {theme === 'light' ? 'Dark' : 'Light'} Mode
        </button>

        <button onClick={() => setGrammarEnabled(!grammarEnabled)}>
          Grammar: {grammarEnabled ? 'ON' : 'OFF'}
        </button>
      </div>
    </div>
  );
};

export default Toolbar;
