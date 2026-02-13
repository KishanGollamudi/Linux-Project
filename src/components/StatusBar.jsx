import React from 'react';

const StatusBar = ({ wordCount, grammarEnabled, grammarIssues, filePath }) => {
  return (
    <div className="status-bar">
      <span>Words: {wordCount}</span>
      <span>Grammar: {grammarEnabled ? 'ON' : 'OFF'}</span>
      <span>Issues: {grammarIssues}</span>
      <span>{filePath || 'Unsaved document'}</span>
    </div>
  );
};

export default StatusBar;
