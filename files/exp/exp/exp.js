const editorElement = document.querySelector('#editor');
var isModified = false;

document.querySelectorAll('[data-command]').forEach(button => {
      button.addEventListener('mousedown', event => event.preventDefault());
      button.addEventListener('click', () => {
        const command = button.dataset.command;
        editorElement.focus();
        document.execCommand(command, false, null);
      });
});

document.querySelectorAll('[data-sel]').forEach(button => {
      //button.addEventListener('mousedown', event => event.preventDefault());
      button.addEventListener('click', () => {
        const sel = button.dataset.sel;
        if(sel === 'UpperCase' || sel === 'LowerCase') {
          const selection = window.getSelection();
          if (!selection.isCollapsed) {
            const selectedText = selection.toString();
            const transformedText = sel === 'UpperCase' ? selectedText.toUpperCase() : selectedText.toLowerCase();
            document.execCommand('insertText', false, transformedText);
          }
        } else {
          editorElement.focus();
          document.execCommand('formatBlock', false, sel);
        }
      });
});

document.getElementById('printPdf').addEventListener('click', async () => {

  const html = editorElement.innerHTML;
  let output = document.getElementById('paged-output-container');
  output.innerHTML = '';

  try {
    const paged = new window.Paged.Previewer();
    const flow = await paged.preview(html,['exp/print.css'],output);
    window.print();
  } catch (error) {
    console.error('Printing failed:', error);
  }
});

document.querySelector('#docNameInput').addEventListener('change', (event) => {
  const newName = event.target.value.trim();
  document.documentElement.style.setProperty('--doc-name', `"${newName}"`);
});

document.querySelector('#titlu').addEventListener('click', () => {
  const t = `<table>
    <tr>
        <td style="border-right: .8px solid #000; padding-bottom: .6em; vertical-align: bottom;"><H1>REQUEST</H1></td>
        <td style="padding: 0 0 .6em 1em; width: 1%; white-space: nowrap;">${getAddress('to')}</td>
    </tr>
    <tr>
        <td colspan="2" style="border: .8px solid #000; border-radius:6px; padding: .6em 0; text-align: center;">The description of the subject-matter<br>to be brought to the attention.</td>
    </tr>
  </table><br>`;
  editorElement.focus();
  document.execCommand('insertHTML', false, t);
});

document.querySelector('#clearAll').addEventListener('click', async() => {
  const selection = window.getSelection();
  if(!selection.isCollapsed) {
    editorElement.focus();
    document.execCommand('insertHTML', false, selection.toString());
    return;
  }
  if(await showPrompt('<b style="color:red">Remove</b> all format?','','ask')) {
    editorElement.innerHTML = `<p>${editorElement.innerText.replace(/(\r?\n)+/g,'<br>')}</p>`;
  }
  /*const dlg = document.getElementById('answer');
  dlg.querySelector('div[name="titlu"]').innerHTML = '<b style="color:red">Remove</b> all format?';
  const cnf = dlg.querySelector('button[name="confirm"]');
  cnf.innerHTML = '&#x2714; REMOVE';
  cnf.addEventListener('click', (e) => {
    editorElement.innerHTML = `<p>${editorElement.textContent}</p>`;
    closeDlg(e.target);
  }, { once: true });
  dlg.showModal();*/
});

function makeRemark(mod) {
  let svg;
  switch(mod) {
    case 'quote':
      svg = '<svg xmlns="http://www.w3.org/2000/svg" width="24" fill="currentColor" viewBox="0 0 24 24"><path d="M14 21v-7q1-9 9-11l1 2q-4 2-4 6h4v10zM0 21v-7Q1 5 9 3l1 2q-4 2-4 6h4v10z"/></svg>';
      break;
    case 'note':
      svg = '<svg xmlns="http://www.w3.org/2000/svg" width="28" fill="currentColor" viewBox="0 -960 960 960"><path d="M200-120q-33 0-56-23t-24-57v-560q0-33 24-56t56-24h357l-80 80H200v560h560v-278l80-80v358q0 33-23 57t-57 23zm160-240v-170l367-367q12-12 27-18t30-6q16 0 31 6t26 18l56 57q11 12 17 27t6 29-5 30-18 26L530-360zm481-424-56-56zM440-440h56l232-232-28-28-29-28-231 231zm260-260-29-28zl28 28z"/></svg>';
      break;
    case 'warning':
      svg = '<svg xmlns="http://www.w3.org/2000/svg" width="28" fill="currentColor" viewBox="0 -960 960 960"><path d="M509-291q11-12 11-29t-11-28-29-12-28 12-12 28 12 29 28 11 29-11m-69-149h80v-240h-80zm40 360q-83 0-156-31t-127-86-85-127-32-156 32-156 85-127 127-85 156-32 156 32 127 85 86 127 31 156-31 156-86 127-127 86-156 31m0-80q134 0 227-93t93-227-93-227-227-93-227 93-93 227 93 227 227 93m0-320"/></svg>';
      break;
    case 'bulb':
      svg = '<svg xmlns="http://www.w3.org/2000/svg" width="28" fill="currentColor" viewBox="0 -960 960 960"><path d="M480-80q-26 0-47-12t-33-34q-33 0-56-23t-24-57v-142q-59-39-94-103t-36-139q0-121 85-205t205-85 206 85 84 205q0 77-35 140t-95 102v142q0 33-23 57t-57 23q-12 21-33 34t-47 12m-80-126h160v-36H400zm0-76h160v-38H400zm-8-118h58v-108l-88-88 42-42 76 76 76-76 42 42-88 88v108h58q54-26 88-76t34-114q0-88-61-149t-149-61-149 61-61 149q0 63 34 114t88 76m88-200"/></svg>';
      break;
    case 'decision':
      svg = '<svg xmlns="http://www.w3.org/2000/svg" width="28" fill="currentColor" viewBox="0 -960 960 960"><path d="M160-120v-80h480v80zm226-194L160-540l84-86 228 226zm254-254L414-796l86-84 226 226zm184 408L302-682l56-56 522 522z"/></svg>';
      break;
    case 'attach':
      svg = '<svg xmlns="http://www.w3.org/2000/svg" width="28" fill="currentColor" viewBox="0 -960 960 960"><path d="M720-330q0 104-73 177T470-80t-177-73-73-177v-370q0-75 53-127t127-53 128 53 52 127v350q0 46-32 78t-78 32-78-32-32-78v-370h80v370q0 13 9 22t21 8 22-8 8-22v-350q-1-42-29-71t-71-29-71 29-29 71v370q-1 71 49 121t121 49q70 0 119-49t51-121v-390h80z"/></svg>';
      break;
    case 'keep':
      svg = '<svg width="28" viewBox="0 0 24 24" fill="currentColor"><path d="M16,12l2,2v2H13v6l-1,1l-1-1V16H6V14l2-2V5H7V3H17V5H16v7ZM8.85,14h6.3L14,12.85V5H10v7.85L8.85,14ZM12,14Z"/></svg>';
      break;
    default: svg = '>';
  }
  const selection = window.getSelection();
  const sel = selection.isCollapsed ? '...' : selection.toString();
  const t = `<table><tr>
      <td style="border-right: .8px solid #000; width: 40px;">${svg}</td>
      <td style="padding-left: 1em;">${sel}</td></tr></table><br>`;
  editorElement.focus();
  document.execCommand('insertHTML', false, t);
}

document.querySelectorAll('[data-remark]').forEach(button => {
  button.addEventListener('click', () => {
      makeRemark(button.dataset.remark);
  });
});

document.querySelector('#horizontalRule').addEventListener('click', () => {
  editorElement.focus();
  document.execCommand('insertHTML', false, '<br><div class="hRule"></div><br>');
});
document.querySelector('#nbsp').addEventListener('click', () => {
  editorElement.focus();
  document.execCommand('insertHTML', false, '&nbsp;');
});
document.querySelector('#endash').addEventListener('click', () => {
  //editorElement.innerHTML = editorElement.innerHTML.replace(/--/g, '&ndash;');
  editorElement.focus();
  document.execCommand('insertHTML', false, '&ndash;');
});
document.querySelector('#sect').addEventListener('click', () => {
  editorElement.focus();
  document.execCommand('insertHTML', false, '&sect;');
});
document.querySelector('#chenar').addEventListener('click', () => {
  const selection = window.getSelection();
  if (!selection.isCollapsed) {
    const selectedText = selection.toString();
    const framedText = `<b class="chenar">${selectedText}</b>`;
    editorElement.focus();
    document.execCommand('insertHTML', false, framedText);
  }
});
document.querySelector('#footerLang').addEventListener('click', (event) => {
  const lng = [
    ['EN', '"Page"', '"of"'],
    ['NO', '""', '"/"'],
    ['RO', '"Pag."', '"din"'],
    ['RU', '"Стр."', '"из"']
  ];
  const el = event.target;
  let ix = lng.findIndex(b => b[0] == el.textContent);
  ix = (ix < lng.length - 1) ? ix+1 : 0;
  el.textContent = lng[ix][0];
  document.documentElement.style.setProperty('--page-text', lng[ix][1]);
  document.documentElement.style.setProperty('--of-text', lng[ix][2]);
});

document.querySelector('#signature').addEventListener('click', async () => {
  const inp = await showPrompt('How many signatories?',['1','*2','3'], 'opt');
  if (!inp) return;
  const blk = '<td style="width:30%;border-top: .8px solid #000; padding-top: .2em;">Signatory,<br>position</td>';

  let t = '<table style="line-height: 1.1;"><tr>';
  if(inp == 1) t += `${blk}<td style="width:70%"></td>`;
  else if(inp == 2) t += `${blk}<td style="width:40%"></td>${blk}`;
  else t += `${blk}<td style="width:5%"></td>${blk}<td style="width:5%"></td>${blk}`;
  t += '</tr></table><br>';

  editorElement.focus();
  document.execCommand('insertHTML', false, t);
});

document.querySelector('#address').addEventListener('click', () => {
  const t = `<table><tr>
        <td>${getAddress('from')}</td>
        <td style="width: 1%;  white-space: nowrap;">${getAddress('to')}</td>
    </tr></table><br>Datum: ${getAddress('date')}<br><br>`;
  editorElement.focus();
  document.execCommand('insertHTML', false, t);
});
document.querySelector('#inlineIcon').addEventListener('click', async () => {
  const inp = await showPrompt('Ex: ink_pen, check_circle, search, info, help, etc.<br>or ex: ink_pen 3 (lines height)<br>or SVG or HTML code:<br>', 'ink_pen');
  if(!inp || inp.trim() == '') return;
  if(inp.charAt(0) == '<') {
    editorElement.focus();
    document.execCommand('insertHTML', false, inp);
    return;
  }
  const parts = inp.split(' ');
  if(parts.length < 2) {
      editorElement.focus();
      document.execCommand('insertHTML', false, `<i><span class="material-symbols-outlined" style="font-size: 1em;">${inp}</span></i>`);
      return;
  }
  let x = parseInt(parts[1], 10); if(isNaN(x)) return;
  editorElement.focus();
  document.execCommand('insertHTML', false, `<span class="material-symbols-outlined" style="font-size: ${x}lh; line-height:1; float: left;">${parts[0]}</span><p></p>`);
});
document.querySelector('#createLink').addEventListener('click', async () => {
  const selection = window.getSelection();
  if (!selection.isCollapsed) {
    const inp = await showPrompt('Enter the link address (URL like https://...)', selection.toString());
    if (inp && inp.trim() !== '') {
      document.execCommand('insertHTML', false, `<a href="$inp" style="font-size: 1em;">${selection.toString()}</a>`);
    }         
  }
});

function getCurrentElement() {
  const selection = window.getSelection();
  if (selection.rangeCount > 0) {
    const anchorNode = selection.anchorNode;
    return anchorNode.nodeType === Node.TEXT_NODE ? anchorNode.parentElement : anchorNode;
  }
  return null;
}

var tableElement;
document.getElementById('insertTable') .addEventListener('click', () => {
  tableElement = getCurrentElement();
  if(!tableElement) return;
  saveSelection();
  tableElement = tableElement.closest('tr,#editor');
  if(tableElement.tagName == 'TR') document.getElementById('modifyTable').showModal();
  else document.getElementById('insertTableDlg').showModal();
});

function reNum(tbl) {
  if(!tbl.hasAttribute('renewable')) return;
  const rgx = />(.)<\/div>/;
  const lttr = tbl.rows[0].cells[0].innerHTML.match(rgx);
  let tip = -1;
  if(lttr) tip = lttr[0].charCodeAt(1); else { console.log('Letter ERROR'); return; }
  if(tip >= 48 && tip <= 57) tip = 0;
  else if(tip >= 65 && tip <= 90) tip = 1;
  else if(tip >= 97 && tip <= 122) tip = 2;
  if(tip == -1) { console.log('LETTER ERROR'); return; }
  let iCnt = 0;
  for (const r of tbl.rows) {
    let clc = (tip == 0) ? (iCnt+1) : String.fromCharCode(iCnt + ((tip == 1) ? 65 : 97));
    r.cells[0].innerHTML = r.cells[0].innerHTML.replace(rgx, (match, cnt) => {
      return `>${clc}</div>`;
    });
    iCnt++;
  }
}

function makeBrd(Tbl, flag) {
  const rs = Tbl.rows.length, cs = Tbl.rows[0].cells.length;
  let st, ln = flag ? 'border-top: .8px solid #000;' : '';
  for(let i = 0; i < rs; i++) {
    for(let c = 0; c < cs; c++) {
      let t = '.5em', r = t, b = t, l = t;
      let brd = ln;
      if(c == 0) l=0; else if(c == cs-1) r=0;
      if(i == 0) { brd=''; t=0; }
      else if(i == rs-1) b=0;
      st = Tbl.rows[i].cells[c].style;
      st.cssText = `width: ${st.width}; padding: ${t} ${r} ${b} ${l}; ${brd}`;
    }
  }
}

function modTable(elm, flag) {
  closeDlg(elm);
  const T = tableElement.closest('table'), par = tableElement.parentNode;
  const clone = tableElement.cloneNode(true);
  switch(flag) {
    case 0: tableElement.before(clone); reNum(T); return;
    case 1: tableElement.after(clone); reNum(T); return;
    case 2: if(T.rows.length < 2) T.remove(); else { tableElement.remove(); reNum(T); } return;
    case 3: T.remove(); return;
    case 4: makeBrd(T, true); return;
    case 5: makeBrd(T, false); return;
    case 6: const prevRow = tableElement.previousElementSibling;
            if(prevRow) { par.insertBefore(tableElement, prevRow); reNum(T); } return;
    case 7: const nextRow = tableElement.nextElementSibling;
    if(nextRow) { par.insertBefore(tableElement, nextRow.nextElementSibling); reNum(T); } return;
  }
}

function closeDlg(el) {
  el.closest('dialog').close();
  restoreSelection();
  editorElement.focus();
}

function getSelectedLines() {
    if(savedRange.collapsed) return null;
    const con = document.createElement("div");
    con.appendChild(savedRange.cloneContents());
    document.body.appendChild(con);
    const txt = con.innerText;
    document.body.removeChild(con);
    return txt.split(/\r?\n/).filter(line => line.length > 0);
}

document.getElementById('tableModalInsert').addEventListener('click', (e) => {
  const T = tableElement.closest('table');
  const val = document.querySelector('dialog input[name="tbl_opt"]:checked').value;
  let lines = getSelectedLines(),
      rows = lines ? lines.length : document.getElementById('tableRows').value;

  if(val == 'one') {
    closeDlg(e.target);
    restoreSelection();
    editorElement.focus();
    document.execCommand('insertHTML', false, `<br><table><tr><td style="border: .8px solid #000; border-radius:6px;padding: 1em;">${lines?lines.join('<br>'):'...'}</td></tr></table><br>`);
    return;
  }

  if(val == 'square') {
    closeDlg(e.target);
    restoreSelection();
    const t = `<br><table><tr>
        <td style="width:1em;border: .8px solid #000; border-right:none; border-radius: 6px 0 0 6px;"><p></p></td>
        <td style="width:auto;padding: .6em 0;">${lines?lines.join('<br>'):'...'}</td>
        <td style="width:1em;border: .8px solid #000; border-left:none; border-radius:0 6px 6px 0;"><p></p></td>
    </tr></table><br>`;
    editorElement.focus();
    document.execCommand('insertHTML', false, t);
    return;
  }

  if(val.startsWith('listDash')) {
    closeDlg(e.target);
    restoreSelection();
    let padLeft = 'padding:0 1em 1em 0;', padRight;
    if(val == 'listDash') padRight = 'padding:0 0 1em 1em;border-left:.8px solid #000;';
    else padRight = 'padding:0 0 1em 0;';

    let t = '<table>';
    for(let r = 0; r < rows; r++) {
        if(r == rows-1) {
          if(val == 'listDash') padRight = padRight.replace('1em 1em;', '0 1em;');
          else padRight = padRight.replace('1em 0;', '0 0;');
          padLeft = 'padding:0 1em 0 0;';
        }
        t += `<tr><td style="width:2em;${padLeft}">&ndash;</td>
        <td style="width:100%;${padRight}">${lines?lines[r]:'...'}</td></tr>`;
    }
    editorElement.focus();
    document.execCommand('insertHTML', false, t + '</table><br>');
    return;
  }

  if(val == 'table') {
    closeDlg(e.target);
    restoreSelection();
    const parts = document.getElementById('tableCols').value.split(' '), L = parts.length;
    let t = '<table>';
    for(let r = 0; r < rows; r++) {
      t += '<tr>';
      let btm1 = '0 1em 1em 0', btm2 = '0 0 1em 0';
      if(r == rows-1) { btm1 = '0 1em 0 0'; btm2 = '0 0 0 0'; }
      for(let c = 0; c < L; c++) {
        t += `<td style="width:${parts[c]};padding:${ (c < L-1) ? btm1 : btm2 }">...</td>`;
      }
      t += '</tr>';
    }
    editorElement.focus();
    document.execCommand('insertHTML', false, t + '</table><br>');
    return;
  }

  if(val.startsWith('list_')) {
    closeDlg(e.target);
    restoreSelection();

    const lttr = document.querySelector('dialog input[name="list_lttr"]:checked').value;
    let lt, btm = ' style="padding-bottom: .8em;"', t = '<table renewable>';
    for (let r = 0; r < rows; r++) {

      if(r == rows-1) btm = '';
      if(lttr == '1') lt = (r+1).toString();
      else if(lttr == 'A') lt = String.fromCharCode(r + 65);
      else lt = String.fromCharCode(r + 97);

      let cnt = lines ? lines[r] : '...';

      if(val == 'list_1') t += `<tr><td style="width: 40px;">
        <div style="display:inline-block;text-align:center;line-height:2em;width:2em;height:2em;border:.8px solid #000;border-radius:50%;">${lt}</div>
        </td><td${btm}>${cnt}</td></tr>`;
      else if(val == 'list_A') t += `<tr><td style="width: 40px;">
        <div style="display:inline-block; height:2em; width:2em; line-height:2em; padding-left:.5em; border: .8px solid #000; border-top-right-radius: 50%; border-bottom-right-radius: 50%;">${lt}</div>
        </td><td${btm}>${cnt}</td></tr>`;
      else if(val == 'list_s') t += `<tr><td style="width: 40px;">
        <div style="display:inline-block;height:30px;aspect-ratio:1;padding:4px 8px;border-top:.8px solid #000;border-left:.8px solid #000;">${lt}</div>
        </td><td${btm}>${cnt}</td></tr>`;
      else t += `<tr><td style="width: 40px;">
        <div style="display:inline-block;width:1.4em;aspect-ratio:1;padding: 0 6px 6px 0;border-right: .8px solid #000;border-bottom: .8px solid #000;border-bottom-right-radius: 60%;">${lt}</div>
        </td><td${btm}>${cnt}</td></tr>`;
    }
    editorElement.focus();
    document.execCommand('insertHTML', false, t + '</table><br>');
    return;
  }

  if(val.startsWith('twoPanel')) {
    closeDlg(e.target);
    restoreSelection();
    const flg = (val == 'twoPanel');
    let i = 0, t = '<table>';
    if(lines) {
      if(rows % 2 == 1) { rows++; lines[rows-1] = '...'; }
      rows /= 2;
    }
    for (let r = 0, i = 0; r < rows; r++, i += 2) {
      t += `<tr><td style="${flg ? 'border-right: .8px solid #000;' : ''}padding: ${r==0?'0':'1em'} .6em 0 0; width: 50%;">${lines?lines[i]:'...'}</td>
        <td style="padding: ${r==0?'0':'1em'} 0 0 .6em;">${lines?lines[i+1]:'...'}</td></tr>`;
    }
    editorElement.focus();
    document.execCommand('insertHTML', false, t + '</table><br>');
    return;
  }

  if(val == 'toc') {
    closeDlg(e.target);
    restoreSelection();
    let t = '<table style="width:100%">';
    for(let i=0; i<4; i++)
      t += `<tr><td><p style="display: flex;align-items: baseline; gap:.3em;">
        <span>${i+1}. Title of the Chapter</span>
        <span style="flex: 1; border-bottom:1px dashed #888;"></span>
        <span>${i+1}</span></p></td></tr>`;
      t += '</table>';
    editorElement.focus();
    document.execCommand('insertHTML', false, t);
    return;
  }
});

document.querySelector('#ribbon').addEventListener('click', () => {
  const selection = window.getSelection();
  if(selection.isCollapsed) return;
const t = `<div style="text-align:center;">
<svg xmlns="http://www.w3.org/2000/svg" width="340" viewBox="0 140 720 170">
<g stroke="#000" stroke-width="2" fill="none">
  <path d="m155 276-55-19M619 193l100 22-45 37 35 53-144-29 3-26m-3 26 54-19"/>
  <path d="M152 249c173-22 284-19 467 8v-91c-204-31-318-31-519 0v27m52 56-52 8v-64m52 56 3 27-145 29 35-54-44-36 99-22"/>
</g>
<text fill="black" font-size="28" dominant-baseline="middle">
<textPath path="M100 218 q260 -50 520 0" startOffset="50%" text-anchor="middle" textLength="450" lengthAdjust="spacingAndGlyphs">
${selection.toString()}</textPath></text>
</svg></div>`;
    editorElement.focus();
    document.execCommand('insertHTML', false, t);
});

document.querySelector('#fineprint').addEventListener('click', () => {
  const selection = window.getSelection();
  editorElement.focus();
  document.execCommand('insertHTML', false, `<p class="fineprint">${selection.isCollapsed ? '...' : selection.toString()}</p>`);
});

/* ------------- Insert Image --------------- */

document.querySelector('#uploadFile').addEventListener('click', () => {
  saveSelection();
  document.getElementById('insertImageDlg').showModal();
});

document.getElementById('imageModalInsert').addEventListener('click', (e) => {
  const elm = getCurrentElement();
  const srcImg = document.querySelector('#previewImage');
  if(srcImg.src == '') {
    const btn = e.target, btnCnt = btn.textContent, btnBkgr = btn.style.backgroundColor;
    btn.style.backgroundColor = '#f86'; btn.textContent = 'NO IMAGE!';
    setTimeout(()=>{btn.style.backgroundColor = btnBkgr; btn.textContent = btnCnt;}, 600);
    return;
  }

  let img_width = document.querySelector('#insertImageDlg input[name="image_width"]:checked').value;
  let img_align = document.querySelector('#insertImageDlg input[name="image_align"]:checked').value;
  const isBrd = document.querySelector('#image_border').checked;

  let st = 'display:inline-block;';
  if(img_width == '100%') {
    st += 'width: 100%; margin:0;';
    img_align = 'none';
  }
  else {
    if(img_width == 'lines') st += `height:${document.getElementById('byLines').value}lh; width:auto;`;
    else st += `width: ${img_width};`;
    if(img_align == 'left') st += 'margin-right:.8em; float:left;';
    else if(img_align == 'right') st += 'margin-left:.8em; float:right;';
  }
  if(isBrd) st += 'border:.8px solid #888;';

  closeDlg(e.target);
  restoreSelection();
  editorElement.focus();


const filter = document.querySelector('#insertImageDlg input[name="img_filter"]:checked').value;
let algn = '', brd = '', t, tb, im, rnd = '';
if(img_width != '100%') {
  if(img_align == 'left') algn = 'margin-right:.8em; float:left;';
  else if(img_align == 'right') algn = 'margin-left:.8em; float:right;';
}
if(img_width == 'lines') {
  tb = 'width: auto;';
  im = `height: calc(${document.getElementById('byLines').value}lh - 2px); width:auto;`;
}
else {
  tb = `width: ${img_width};`;
  im = 'width:100%;'
}
if(document.querySelector('#image_border').checked) brd = 'border:.8px solid #888;';
if(document.querySelector('#image_round').checked) rnd = 'border-radius:.5em;';

switch(document.querySelector('#insertImageDlg input[name="img_format"]:checked').value) {

case 'none':
  t = `<img src="${srcImg.src}" style="${img_width == 'lines'?im:tb}${algn}${brd}${filter}${rnd}display:block;"/>`;
  break;

case 'dock':
  if(img_width == 'lines') im = `height: calc(${document.getElementById('byLines').value*1 - 1}lh - 2px); width:auto;`;
  const s = `style="display:flex;align-items: flex-end;justify-content: ${img_align == 'none'?'center':img_align};${isBrd?'padding: 0 4px;':''}"`;
  t = `<table style="${tb}${algn}${brd}"><tr><td>
  <img src="${srcImg.src}" style="${im}${filter}${rnd}display:block;"/>
  </td></tr><tr><td ${s}>...</td></tr></table>`;
  break;

case 'Transp':
  t = `<table style="${tb}${algn}${brd}">
  <tr><td style="display: grid;">
  <img style="grid-area: 1 / 1;${im}${filter}display:block;${rnd}" src="${srcImg.src}"/>
  <p style="grid-area: 1 / 1; height:2em; background-color:rgb(0,0,0,.3); color:#fff; align-self: end;text-align:center; line-height:2em; z-index:99;${rnd == '' ? '' : 'border-radius:0 0 .5em .5em;'}">...</p>
  </td></tr></table>`;
  break;

case 'Grayscale':
  if(img_width == 'lines') im = `height: calc(${document.getElementById('byLines').value*1 - 1}lh - 2px - 1.2em); width:auto;`;
  t = `<table style="${tb}${algn}"><tr><td style="display: grid; border:.8px solid #ccc;padding:.6em .6em 0 .6em;">
  <img style="grid-area: 1 / 1;${im}${filter}display:block;margin-bottom:1.1lh;${rnd}${brd}" src="${srcImg.src}"/>
  <p style="grid-area: 1 / 1;display:flex;align-items: flex-end;justify-content: center;z-index:99;">...</p>
  </td></tr></table>`;
  break;

case 'Sepia':
  t = `<table style="${tb}${algn}${brd}"><tr><td style="display: grid;overflow: hidden;">
  <img style="grid-area: 1 / 1;${im}${filter}" src="${srcImg.src}"/>
  <p style="grid-area: 1 / 1; background: radial-gradient(ellipse closest-side,transparent 0%,transparent 50%,white 100%); display:flex;align-items: flex-end;justify-content: center;z-index:99;">...</p>
  </td></tr></table>`;
  break;

case 'Blur':
  const f = filter == '' ? 'filter:blur(6px);': filter.slice(0, -1) + " blur(6px);";
  t = `<table style="${tb}${algn}${brd}"><tr><td style="display: grid;overflow: hidden;">
  <img style="grid-area: 1 / 1; ${im}${filter}display:block;" src="${srcImg.src}"/>
  <img style="grid-area: 1 / 1; ${im}${f}transform: scaleX(1.06);clip-path: inset(calc(100% - 2.2em) 0 0 0);" src="${srcImg.src}"/>
  <p style="grid-area: 1 / 1; height:2.2em; background-color:rgb(255,255,255,.2); box-shadow: inset 0 1px 3px rgba(255,255,255,.4); align-self: end;text-align:center; line-height:2.2em; z-index:99;">...</p>
  </td></tr></table>`;
  break;
}
document.execCommand('insertHTML', false, t);
});

document.querySelector('#fileInput').addEventListener('change', (event) => {
  const file = event.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    const base64File = e.target.result;
    document.getElementById('placeHolder').style.display = "none";
    document.getElementById('previewImage').src = base64File;
  };
  reader.readAsDataURL(file);
});
/*=============================== TAKE INTO THE CLIPBOARD ===================*/
document.querySelector('#takeClipboard').addEventListener('click', async (event) => {
  navigator.clipboard.writeText(editorElement.innerHTML)
  .then((result) => { event.target.style.color = '#0c0'; })
  .catch((error) => { event.target.style.color = '#c00'; })
  .finally(() => { setTimeout(() => { event.target.style.color = ''; }, 600); });
});
/*=============================== ALERT ON LEAVE ===================*/
window.addEventListener('beforeunload', (event) => {
    if(!isModified) return;
    event.preventDefault();
    event.returnValue = '';
});

function getAddress(flag) {
  if(flag == 'date') {
    const now = new Date();
    return `${('0' + now.getDate()).slice(-2)}.${('0' + (now.getMonth() + 1)).slice(-2)}.${now.getFullYear()}`;
  }
  return `${flag == 'from' ? '[Absender]<br>Abs.:' : '[Empfänger]<br>An:'} Vorname Nachname<br>Goethestraße 42<br>60313 Frankfurt am Main<br>Germany`;
}

editor.addEventListener('input', () => { isModified = true; });
editorElement.focus();

document.querySelector('#changeFont').addEventListener('click', () => {
  document.getElementById('selectFontsDlg').showModal()
});

function selectFont(btn) {
  let base = document.querySelector('dialog input[name="font_select"]:checked').value,
      head = document.querySelector('dialog input[name="Hfont_select"]:checked').value,
      size = document.getElementById('fSize').value + 'px',
      href = '', font = null, Hfont = null;
  if(base != 'Default') font = base.split(':')[0].replace(/\+/g, ' ');
  if(head != 'Default') Hfont = head.split(':')[0].replace(/\+/g, ' ');
  if(font || Hfont)
      href = `https://fonts.googleapis.com/css2?${font?('family='+base):''}${font && Hfont?'&':''}${Hfont?('family='+head):''}&display=swap`;
  if(!font) font = 'Roboto, Arial, sans-serif';
  if(!Hfont) Hfont = 'Roboto, Arial, sans-serif';

  document.getElementById('curFonts').href = href;
  document.documentElement.style.setProperty('--font-fam', font);
  document.documentElement.style.setProperty('--font-famH', Hfont);
  document.documentElement.style.setProperty('--font-size', size);
  closeDlg(btn);
  return;
}

let savedRange = null;

function saveSelection() {
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
        savedRange = selection.getRangeAt(0);
    }
}

function restoreSelection() {
    const selection = window.getSelection();
    if (savedRange) {
        selection.removeAllRanges();
        selection.addRange(savedRange);
    }
}

function makeOptions(grp, arr) {
  grp.replaceChildren();
  for(let x of arr) {
    const el = document.createElement('input'),
      lb = document.createElement('label');
    lb.className = 'radioBtn';
    el.type = 'radio'; el.name = 'promptRadio';
    lb.append(el);
    if(x.startsWith('*')) { el.checked = true; lb.append(x.slice(1)); }
    else lb.append(x);
    grp.append(lb);
  }
}

function showPrompt(message, defaultValue = '', tip = 'inp') {
    return new Promise((resolve) => {
        saveSelection();
        const modal = document.getElementById('PromptModal');
        const inputEl = modal.querySelector('#promptInput');
        const grp = modal.querySelector('#radioGroup');
        const submitBtn = modal.querySelector('#promptSubmit');
        const cancelBtn = modal.querySelector('#promptCancel');

        modal.querySelector('#promptMessage').innerHTML = message;
        if(tip == 'inp') {
          inputEl.style.display = 'block';
          inputEl.value = defaultValue;
          inputEl.focus();
        }
        else if(tip == 'opt') {
          makeOptions(grp, defaultValue);
          grp.style.display = 'grid';
          grp.style.gridTemplateColumns = `repeat(${defaultValue.length}, auto)`;
          grp.focus();
        }
        else submitBtn.focus();
        
        modal.showModal();

        const onSubmit = () => {
            let val;
            if(tip == 'inp') val = inputEl.value;
            else if(tip == 'opt') val = grp.querySelector('label:has(input:checked)').textContent;
            else val = true;
            cleanup();
            resolve(val);
        };

        const onCancel = () => {
            cleanup();
            resolve(null);
        };

        const cleanup = () => {
            modal.close();
            submitBtn.removeEventListener('click', onSubmit);
            cancelBtn.removeEventListener('click', onCancel);
            modal.removeEventListener('keydown', onKeydown);
            inputEl.style.display = 'none';
            grp.style.display = 'none';
            editorElement.focus();
            restoreSelection();
        };

        const onKeydown = (e) => {
          if (e.key === 'Enter') { e.preventDefault(); onSubmit(); }
          if (e.key === 'Escape') onCancel();
        };

        submitBtn.addEventListener('click', onSubmit);
        cancelBtn.addEventListener('click', onCancel);
        modal.addEventListener('keydown', onKeydown);
    });
}

/* ------------------------ Local Storage --------------------- */
const locPrefix = 'miniEditor';

document.getElementById('saveDoc').addEventListener('click',  async () => {
  const name = document.getElementById('docNameInput').value.trim();
  if(name == '') { notif(false, 'Set the title!', 1500); return; }
  saveDoc(name, { content: editorElement.innerHTML }, false);

  async function saveDoc(key, jsn, ovrwr) {
    const k = locPrefix + key;
    if(!ovrwr) if(localStorage.getItem(k)) {
      if(await showPrompt('Doc "' + key + '" already exists. Overwrite?','','ask'))
        saveDoc(key, jsn, true);
      else return;
    }
    const dt = new Date();
    const d = dt.toLocaleDateString("de-DE") + '\n' + dt.toLocaleTimeString("de-DE", { hour12: false });;
    const val = { name: key, date: d, content: jsn.content };
    try {
      localStorage.setItem(k, JSON.stringify(val));
      notif(true, "Saved!");
      isModified = false;
    } catch(err) {
      notif(false, "Error!");
    }
  }
});

document.getElementById('openDoc').addEventListener('click',  async () => {
  if(isModified) if(! await showPrompt("You are about to loose changes. Proceed anyway?",'','ask')) return;
  document.getElementById('loadFromFile').showModal();
	const t = document.getElementById('locStorage'),
		locLen = localStorage.length,
		prefLen = locPrefix.length;
	t.replaceChildren();

	for (let i = 0; i < locLen; i++) {
    const key = localStorage.key(i);
    if (!key.startsWith(locPrefix)) continue;

	  const jsn = JSON.parse(localStorage.getItem(key));
	  const r = t.insertRow();
	  let c = r.insertCell();
    c.textContent = key.slice(prefLen);
    c.addEventListener('click', e => {
      const name = e.target.closest('td').textContent;
      const key = locPrefix + name;
      const j = JSON.parse(localStorage.getItem(key));
      editorElement.innerHTML = j.content;
      document.getElementById('docNameInput').value = j.name;
      document.documentElement.style.setProperty('--doc-name', `"${j.name}"`);
      isModified = false;
      e.target.closest('dialog').close();
    });
	  r.insertCell().innerText = jsn.date;
	  c = r.insertCell();
    c.textContent = '❌';
	  c.addEventListener('click', async (e) => {
      const curRow = e.target.closest('tr');
      const key = curRow.cells[0].textContent;
      if(await showPrompt('Delete ' + key + '?','','ask'))
        localStorage.removeItem(locPrefix + key);
        curRow.closest('dialog').close();
    });
  }
});

function notif(poz, txt, tmp = 400) {
  const d = document.createElement('div'), s = d.style;
  d.textContent = txt;
  s.position = "absolute";
  s.backgroundColor = poz ? "#080" : "#a00";
  s.padding = "1em 2em";
  s.borderRadius = '12px';
  s.color = "#fff";
  s.top = '50%'; s.left = '50%';
  s.transform = 'translate(-50%, -50%)';
  document.body.append(d);
  setTimeout(()=>{ d.remove() }, tmp);
}

editorElement.addEventListener('paste', (event) => {
  event.preventDefault();
  const text = event.clipboardData?.getData('text/plain');
  if (!text) return;
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return;
  const range = selection.getRangeAt(0);
  range.deleteContents();

  const fragment = document.createDocumentFragment();
  const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);

  lines.forEach((line, index) => {
    if (index > 0) fragment.appendChild(document.createElement('br'));
    fragment.appendChild(document.createTextNode(line));
  });
  const lastNode = fragment.lastChild;
  range.insertNode(fragment);

  if (lastNode) {
    range.setStartAfter(lastNode);
    range.collapse(true);
    selection.removeAllRanges();
    selection.addRange(range);
  }
});



editorElement.focus();
