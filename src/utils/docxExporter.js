export const exportDocx = async (plainText) => {
  return window.manjaWordAPI.exportDocx({ text: plainText });
};

export const exportPdf = async (html) => {
  return window.manjaWordAPI.exportPdf({ html });
};
