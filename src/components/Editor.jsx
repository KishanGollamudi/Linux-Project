import React, { useMemo, useRef, useEffect } from 'react';
import ReactQuill from 'react-quill';
import DOMPurify from 'dompurify';

const modules = {
  toolbar: false,
  history: {
    delay: 750,
    maxStack: 100,
    userOnly: true
  }
};

const formats = [
  'bold',
  'italic',
  'underline',
  'header',
  'list',
  'bullet',
  'align',
  'font',
  'size'
];

const marginClassMap = {
  narrow: 'editor-margin-narrow',
  normal: 'editor-margin-normal',
  wide: 'editor-margin-wide'
};

const Editor = ({ value, onChange, lineSpacing, margins, setQuillRef }) => {
  const editorRef = useRef(null);

  useEffect(() => {
    if (editorRef.current) {
      const quill = editorRef.current.getEditor();
      setQuillRef(quill);
      window.__manjaQuill = quill;
    }

    return () => {
      delete window.__manjaQuill;
    };
  }, [setQuillRef]);

  const sanitizedValue = useMemo(() => DOMPurify.sanitize(value), [value]);

  return (
    <div
      className={`editor-shell ${marginClassMap[margins] || marginClassMap.normal}`}
      style={{ '--line-spacing': lineSpacing }}
    >
      <ReactQuill
        ref={editorRef}
        value={sanitizedValue}
        onChange={onChange}
        modules={modules}
        formats={formats}
        className="manja-editor"
      />
    </div>
  );
};

export default Editor;
