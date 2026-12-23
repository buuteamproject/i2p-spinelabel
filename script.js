
/* ==================================================
   1. DEFAULT DATA
================================================== */

const defaults = {
  templates: [
    {
      id: 'TemplateR',
      name: 'TemplateR',
      desc: 'หนังสืออ้างอิง',
      mark: 'R',
      top: '#f0e96b',
      second: '#b77ab9'
    },
    {
      id: 'TemplateG',
      name: 'TemplateG',
      desc: 'หนังสือทั่วไป',
      mark: 'G',
      top: '#f0e96b',
      second: '#b77ab9'
    },
    {
      id: 'Thesis',
      name: 'Thesis',
      desc: 'วิทยานิพนธ์',
      mark: 'THS',
      top: '#f0e96b',
      second: '#b77ab9'
    },
    {
      id: 'Big Book',
      name: 'Big Book',
      desc: 'หนังสือโชว์เล่มใหญ่',
      mark: 'B',
      top: '#f0e96b',
      second: '#b77ab9'
    },
    {
      id: 'Research',
      name: 'Research',
      desc: 'วิจัย',
      mark: 'RES',
      top: '#f0e96b',
      second: '#b77ab9'
    }
    ],

  locations: []
};


/* ==================================================
   2. MAIN DATA
================================================== */

let state = loadState();

// โหลดรายการ Label ที่บันทึกอัตโนมัติ
let items = loadAutoSave();

let editingIndex = null;
let toastTimer = null;


// โหลดข้อมูลจาก Local Storage
function loadState() {
  try {
    const saved = JSON.parse(
      localStorage.getItem('spineLabelData')
    );

    return {
      templates:
        Array.isArray(saved?.templates) && saved.templates.length > 0
          ? saved.templates
          : structuredClone(defaults.templates),

      locations:
        Array.isArray(saved?.locations) && saved.locations.length > 0
          ? saved.locations
          : [...defaults.locations]
    };

  } catch (error) {
    console.error('Load state error:', error);
    return structuredClone(defaults);
  }
}


// บันทึกการตั้งค่า
function save() {
  try {
    localStorage.setItem(
      'spineLabelData',
      JSON.stringify(state)
    );
  } catch (error) {
    console.error('Save state error:', error);
    notify('ไม่สามารถบันทึกการตั้งค่าได้');
  }
}


// โหลดรายการ Label ที่บันทึกไว้
function loadAutoSave() {
  try {
    const saved = localStorage.getItem('spineLabelAutoSave');

    if (!saved) return [];

    const data = JSON.parse(saved);

    return Array.isArray(data) ? data : [];

  } catch (error) {
    console.error('Auto save load error:', error);
    return [];
  }
}


// บันทึกรายการ Label อัตโนมัติ
function saveAutoSave() {
  try {
    localStorage.setItem(
      'spineLabelAutoSave',
      JSON.stringify(items)
    );

    return true;

  } catch (error) {
    console.error('Auto save error:', error);
    notify('บันทึกข้อมูลไม่สำเร็จ กรุณาส่งออกข้อมูลสำรอง');
    return false;
  }
}
/* ==================================================
   3. UTILITY FUNCTIONS
================================================== */
// เรียก Element ด้วย ID
function $(id) {
  return document.getElementById(id);
}

// ป้องกัน HTML แทรกในข้อมูล
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}


// แสดงข้อความแจ้งเตือน
function notify(message) {
  const toast = $('toast');

  if (!toast) {
    console.log(message);
    return;
  }

  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2300);
}


// ตรวจสอบ Element
function setValue(id, value) {
  const element = $(id);

  if (element) {
    element.value = value ?? '';
  }
}


// เรียกใช้ฟังก์ชันกับ Element ที่มีอยู่จริง
function on(id, event, callback) {
  const element = $(id);

  if (element) {
    element.addEventListener(event, callback);
  }
}


/* ==================================================
   4. FORM DATA
================================================== */

// Template ที่เลือก
function selectedTemplate() {
  const select = $('template');

  if (!select || !state.templates.length) {
    return null;
  }

  return state.templates.find(
    template => template.id === select.value
  ) || state.templates[0];
}

// กำหนดตัวอักษรแถบบนตาม Template
function applyTemplateLetter() {
  const template = selectedTemplate();

  if (!template) return;

  if (template.id === 'Research') {
    // เฉพาะงานวิจัยให้เป็น R อัตโนมัติ
    setValue('topLetter', 'R');
  } else {
    // Template อื่นให้กลับเป็นช่องว่าง
    setValue('topLetter', '');
  }

  checkLetterColor('topLetter');
  updatePreview();
}

// ดึงข้อมูลจากฟอร์ม
function getForm() {
  return {
    template: $('template')?.value || '',
    barcode: $('barcode')?.value.trim() || '',
    callNumber: $('callNumber')?.value.trim() || '',
    copyNo: $('copyNo')?.value.trim() || '',
    other: $('other')?.value.trim() || '',

    topLetter: $('topLetter')?.value.trim().toUpperCase() || '',
    bottomLetter: $('bottomLetter')?.value.trim().toUpperCase() || ''
  };
}


// จัดรูปแบบ Call Number
function callLines(data) {
  return [
    data.callNumber,
    data.other,
    data.copyNo ? `C.${data.copyNo}` : ''
  ]
    .filter(Boolean)
    .join('\n');
}


/* ==================================================
   5. LETTER COLORS
================================================== */

const letterColors = {
  A: '#f2ed91',
  B: '#ffff56',
  C: '#9c8d4a',
  D: '#f0b062',
  E: '#be683d',
  F: '#6f4525',
  G: '#8c6e4c',
  H: '#95865f',
  J: '#efd7d7',
  K: '#eb98ba',
  L: '#e93725',
  M: '#ae7cba',
  N: '#971e62',
  P: '#c7d4e7',
  Q: '#a0a1d6',
  R: '#2f68b0',
  S: '#7abed3',
  T: '#b3dcd8',
  U: '#969b51',
  V: '#689972',
  X: '#c0bfb6',
  Z: '#668834'

};


function getLetterColor(letter) {
  const selectedLetter = (letter || '').toUpperCase();
  return letterColors[selectedLetter] || '#ffffff';
}

function checkLetterColor(id) {
  const input = $(id);
  if (!input) return;

  const letter = input.value.trim().toUpperCase();

  // สร้างพื้นที่แสดงข้อความแจ้งเตือน
  let message = input.parentElement.querySelector('.letter-error');

  if (!message) {
    message = document.createElement('small');
    message.className = 'letter-error';
    input.parentElement.appendChild(message);
  }

  // ถ้าไม่ได้กรอก ให้ล้างการแจ้งเตือน
  if (!letter) {
    message.textContent = '';
    input.classList.remove('input-error');
    return;
  }

  // ตรวจสอบสี
  if (!Object.prototype.hasOwnProperty.call(letterColors, letter)) {
    message.textContent =
      `* ตัวอักษรไม่ได้กำหนดให้ใช้ในการลงรายการ `;

    input.classList.add('input-error');
  } else {
    message.textContent = '';
    input.classList.remove('input-error');
  }
}
/* ==================================================
   6. LABEL MARKUP
================================================== */

function labelMarkup(data, className = 'label') {

  const template = state.templates.find(
    item => item.id === data.template
  ) || state.templates[0];

  if (!template) {
    return '';
  }

  const mark = template.mark || '';

  const defaultTopLetter =
    mark.slice(0, 1) === 'T'
      ? 'A'
      : mark.slice(0, 1);

  const defaultBottomLetter =
    mark.slice(1, 2) || 'M';

   // ใช้เฉพาะตัวอักษรที่ผู้ใช้กรอกจริง
  const topLetter = (data.topLetter || '').toUpperCase();

  const bottomLetter = (data.bottomLetter || '').toUpperCase();

  // แสดงสีเมื่อมีตัวอักษรเท่านั้น
const topColor = topLetter
  ? getLetterColor(topLetter)
  : 'transparent';

const bottomColor = bottomLetter
  ? getLetterColor(bottomLetter)
  : 'transparent';

  return `
    <div class="${className}">

      <div
        class="label-band"
        style="background-color:${esc(topColor)}"
      >
        ${esc(topLetter)}
      </div>

      <div
        class="label-band second"
        style="background-color:${esc(bottomColor)}"
      >
        ${esc(bottomLetter)}
      </div>

      <div class="label-middle">

        <div class="label-watermark">
          ${esc(mark)}
        </div>

        <div class="label-call">
          ${esc(callLines(data))}
        </div>

      </div>

      <div class="label-barcode">
        ${esc(data.barcode)}
      </div>

    </div>
  `;
}


/* ==================================================
   7. LABEL PREVIEW
================================================== */

function updatePreview() {

  const preview = $('previewLabel');

  if (!preview) return;

  const data = getForm();
  const template = selectedTemplate();

  preview.innerHTML = labelMarkup(data);

  const previewType = $('previewType');

  if (previewType) {
    previewType.textContent = template
      ? template.name.toUpperCase()
      : 'TEMPLATE';
  }
}


/* ==================================================
   8. LABEL MANAGEMENT
================================================== */

// เพิ่มหรือบันทึกการแก้ไข Label
function addLabel() {

  const data = getForm();

  if (!data.barcode || !data.callNumber) {
    notify('กรุณากรอก Barcode และ Call Number');
    return;
  }

  if (editingIndex !== null) {

    items[editingIndex] = data;

    notify('แก้ไขรายการเรียบร้อยแล้ว');

  } else {

    items.push(data);

    notify('เพิ่มรายการเรียบร้อยแล้ว');
  }

  editingIndex = null;

  // บันทึกก่อนแสดงผล
  saveAutoSave();

  renderRows();
  resetForm();
}


// ลบ Label
function removeItem(index) {

  if (index < 0 || index >= items.length) return;

  items.splice(index, 1);

  saveAutoSave();

  renderRows();

  notify('ลบรายการแล้ว');
}


// แก้ไข Label
function editItem(index) {

  const data = items[index];

  if (!data) return;

  setValue('template', data.template);
  setValue('barcode', data.barcode);
  setValue('callNumber', data.callNumber);
  setValue('copyNo', data.copyNo);
  setValue('other', data.other);
  setValue('topLetter', data.topLetter);
  setValue('bottomLetter', data.bottomLetter);

  editingIndex = index;

  updatePreview();

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });

  notify('กำลังแก้ไขรายการเดิม');
}



function resetForm() {

  // ยกเลิกสถานะแก้ไข
  editingIndex = null;

  // ล้างเฉพาะข้อมูลของหนังสือ
  [
    'barcode',
    'callNumber',
    'copyNo',
    'other'
  ].forEach(id => setValue(id, ''));

  // คง Template ที่เลือกไว้
  // ให้ระบบเติมตัวอักษรและสีตาม Template เดิม
  applyTemplateLetter();

  // รีเซ็ตตัวอักษรแถบล่างตามค่าเริ่มต้น
  setValue('bottomLetter', '');

  // อัปเดตตัวอย่าง
  updatePreview();
}



// ล้างรายการทั้งหมด
function clearAll() {

  if (!items.length) {
    notify('ไม่มีรายการให้ล้าง');
    return;
  }

  if (!confirm('ต้องการล้างรายการทั้งหมดหรือไม่?')) {
    return;
  }

  items = [];
  editingIndex = null;

  // ต้องบันทึก Array ว่างด้วย
  saveAutoSave();

  renderRows();
  resetForm();

  notify('ล้างรายการทั้งหมดแล้ว');
}

/* ==================================================
   9. LABEL TABLE
================================================== */

function renderRows() {

  const countPill = $('countPill');
  const labelRows = $('labelRows');

  if (countPill) {
    countPill.textContent = `${items.length} รายการ`;
  }

  if (!labelRows) return;

  labelRows.innerHTML = items.length

    ? items.map((data, index) => `
        <tr>

          <td>${index + 1}</td>

          <td class="mono">
            ${esc(data.barcode)}
          </td>

          <td class="mono">
            ${esc(callLines(data).replace(/\n/g, ' / '))}
          </td>

          <td>
            <span class="pill">
              ${esc(data.template)}
            </span>
          </td>

          <td>
            <div class="row-actions">

              <button
                type="button"
                class="icon-btn"
                onclick="editItem(${index})"
              >
                แก้ไข
              </button>

              <button
                type="button"
                class="icon-btn"
                onclick="removeItem(${index})"
              >
                ลบ
              </button>

            </div>
          </td>

        </tr>
      `).join('')

    : `
        <tr>
          <td colspan="6" class="empty">
            ยังไม่มีรายการ กรุณากรอกข้อมูลและกด “เพิ่มรายการ”
          </td>
        </tr>
      `;
}

/* ==================================================
   10. PRINT SYSTEM
================================================== */



function printItems(data) {
  if (!data || !data.length) {
    notify('ยังไม่มีรายการสำหรับพิมพ์');
    return;
  }

  const printSheet = document.getElementById('printSheet');
  const app = document.querySelector('.app');

  if (!printSheet || !app) {
    notify('ไม่พบพื้นที่พิมพ์หรือหน้าเว็บไซต์');
    console.error('printSheet หรือ .app ไม่พบ');
    return;
  }

  // A4: 4 คอลัมน์ x 6 แถว = 24 Label
  const labelsPerPage = 24;
  let pagesHTML = '';

  for (let i = 0; i < data.length; i += labelsPerPage) {
    const pageItems = data.slice(i, i + labelsPerPage);

    pagesHTML += `
      <div class="print-page">
        ${pageItems
          .map(item => labelMarkup(item, 'label print-label'))
          .join('')}
      </div>
    `;
  }

  printSheet.innerHTML = pagesHTML;

  // เก็บตำแหน่งและค่าการแสดงผลเดิม
  const originalParent = printSheet.parentNode;
  const originalNextSibling = printSheet.nextSibling;
  const oldAppDisplay = app.style.display;
  const oldSheetDisplay = printSheet.style.display;

  // ย้ายพื้นที่พิมพ์ออกมาเป็นลูกโดยตรงของ body
  document.body.appendChild(printSheet);

  // บังคับซ่อนหน้าเว็บไซต์และแสดงเฉพาะ Label
  app.style.setProperty('display', 'none', 'important');
  printSheet.style.setProperty('display', 'block', 'important');

  let restored = false;

  function restorePrint() {
    if (restored) return;
    restored = true;

    // คืนพื้นที่พิมพ์ไปตำแหน่งเดิม
    if (originalNextSibling &&
        originalNextSibling.parentNode === originalParent) {
      originalParent.insertBefore(printSheet, originalNextSibling);
    } else {
      originalParent.appendChild(printSheet);
    }

    // คืนค่าการแสดงผลเดิม
    app.style.display = oldAppDisplay;
    printSheet.style.display = oldSheetDisplay;

    window.removeEventListener('afterprint', restorePrint);
  }

  window.addEventListener('afterprint', restorePrint);

  // เรียกหน้าพิมพ์
  requestAnimationFrame(() => {
    window.print();
  });
}


/* ==================================================
   11. PAGE NAVIGATION
================================================== */

function showPage(name) {
  const targetPage = $('page-' + name);

  if (!targetPage) {
    console.error('Page not found:', name);
    return;
  }

  document.querySelectorAll('.page').forEach(page => {
    page.classList.remove('active');
  });

  targetPage.classList.add('active');

  document.querySelectorAll('.nav button').forEach(button => {
    button.classList.toggle(
      'active',
      button.dataset.page === name
    );
  });

  const crumb = $('crumbName');

  if (crumb) {
    crumb.textContent = {
      create: 'สร้าง Label',
      templates: 'รูปแบบ Template',
      locations: 'จัดการ Location',
      colors: 'จัดการสี',
      guide: 'วิธีใช้งาน'
    }[name] || name;
  }

  if (name === 'templates') renderTemplates();
  if (name === 'locations') renderLocations();
  if (name === 'colors') renderColors();
}

/* ==================================================
   12. TEMPLATE MANAGEMENT
================================================== */

// แสดง Template
function renderTemplates() {

  const grid = $('templateGrid');

  if (!grid) return;

  grid.innerHTML = state.templates
    .map(template => `
      <div class="template-tile">

        <div class="mini">
          <span style="background:${esc(template.top)}"></span>
          <span style="background:${esc(template.second)}"></span>
          <span>${esc(template.mark)}</span>
        </div>

        <strong>${esc(template.name)}</strong>

        <small>${esc(template.desc)}</small>

        <button
          type="button"
          class="btn small"
          onclick="useTemplate('${esc(template.id)}')"
        >
          เลือก Template
        </button>

      </div>
    `)
    .join('');
}


// เลือก Template
function useTemplate(id) {

  setValue('template', id);

  updatePreview();
  showPage('create');

  notify('เลือก Template แล้ว');
}


// เพิ่ม Template
function addTemplateModal() {

  openModal(
    'เพิ่ม Template',

    `
      <div class="form-grid">

        <div class="field">
          <label>ชื่อ Template *</label>
          <input id="mName" placeholder="เช่น Special Collection">
        </div>

        <div class="field">
          <label>คำอธิบาย</label>
          <input id="mDesc" placeholder="ประเภททรัพยากร">
        </div>

        <div class="field">
          <label>ตัวอักษรลายน้ำ</label>
          <input id="mMark" maxlength="4" placeholder="เช่น SC">
        </div>

        <div class="field">
          <label>สีแถบบน</label>
          <input id="mTop" type="color" value="#e9df78">
        </div>

        <div class="field">
          <label>สีแถบล่าง</label>
          <input id="mSecond" type="color" value="#a8c4d2">
        </div>

      </div>
    `,

    () => {

      const name = $('mName')?.value.trim();

      if (!name) {
        notify('กรุณาระบุชื่อ Template');
        return false;
      }

      if (
        state.templates.some(
          template => template.name.toLowerCase() === name.toLowerCase()
        )
      ) {
        notify('มีชื่อ Template นี้แล้ว');
        return false;
      }

      state.templates.push({
        id: name,
        name,
        desc: $('mDesc')?.value.trim() || 'รูปแบบเพิ่มเติม',
        mark: $('mMark')?.value.trim() || name.slice(0, 2).toUpperCase(),
        top: $('mTop')?.value || '#e9df78',
        second: $('mSecond')?.value || '#a8c4d2'
      });

      save();
      renderSelects();
      renderTemplates();

      notify('เพิ่ม Template แล้ว');

      return true;
    }
  );
}


/* ==================================================
   13. LOCATION MANAGEMENT
================================================== */

// แสดง Location
function renderLocations() {

  const list = $('locationList');

  if (!list) return;

  list.innerHTML = state.locations
    .map((location, index) => `
      <div class="setting-row">

        <div>
          <strong>${esc(location)}</strong>
          <small>Location ${index + 1}</small>
        </div>

        <button
          type="button"
          class="btn small danger"
          onclick="deleteLocation(${index})"
        >
          ลบ
        </button>

      </div>
    `)
    .join('');
}


// เพิ่ม Location
function addLocation() {

  const input = $('newLocation');

  if (!input) return;

  const value = input.value.trim();

  if (!value) {
    notify('กรุณากรอกชื่อ Location');
    return;
  }

  if (state.locations.includes(value)) {
    notify('มี Location นี้แล้ว');
    return;
  }

  state.locations.push(value);

  input.value = '';

  save();
  renderLocations();
  renderSelects();

  notify('เพิ่ม Location แล้ว');
}


// ลบ Location
function deleteLocation(index) {

  if (state.locations.length < 2) {
    notify('ต้องมี Location อย่างน้อย 1 รายการ');
    return;
  }

  if (index < 0 || index >= state.locations.length) return;

  state.locations.splice(index, 1);

  save();
  renderLocations();
  renderSelects();

  notify('ลบ Location แล้ว');
}


/* ==================================================
   14. COLOR MANAGEMENT
================================================== */

// แสดงสี Template
function renderColors() {

  const list = $('colorList');

  if (!list) return;

  list.innerHTML = state.templates
    .map(template => `
      <div class="setting-row">

        <div>

          <strong>
            ${esc(template.name)} — ${esc(template.desc)}
          </strong>

          <small>

            <span
              class="swatch"
              style="background:${esc(template.top)}"
            ></span>
            แถบบน

            <span
              class="swatch"
              style="background:${esc(template.second)}"
            ></span>
            แถบล่าง

          </small>

        </div>

        <div style="display:flex;gap:8px">

          <input
            type="color"
            value="${esc(template.top)}"
            aria-label="สีแถบบน"
            onchange="setColor('${esc(template.id)}','top',this.value)"
          >

          <input
            type="color"
            value="${esc(template.second)}"
            aria-label="สีแถบล่าง"
            onchange="setColor('${esc(template.id)}','second',this.value)"
          >

        </div>

      </div>
    `)
    .join('');
}


// เปลี่ยนสี
function setColor(id, key, value) {

  const template = state.templates.find(
    item => item.id === id
  );

  if (!template || !['top', 'second'].includes(key)) return;

  template[key] = value;

  save();
  renderColors();
  updatePreview();

  notify('ปรับสีเรียบร้อย');
}


/* ==================================================
   15. MODAL
================================================== */

// เปิด Modal
function openModal(title, body, handler) {

  const modal = $('modal');

  if (!modal) {
    notify('ไม่พบหน้าต่าง Modal');
    return;
  }

  $('modalTitle').textContent = title;
  $('modalBody').innerHTML = body;

  modal.classList.add('show');

  const confirmButton = $('confirmModal');

  if (confirmButton) {
    confirmButton.onclick = () => {

      if (handler()) {
        modal.classList.remove('show');
      }

    };
  }
}


// ปิด Modal
function closeModal() {

  const modal = $('modal');

  if (modal) {
    modal.classList.remove('show');
  }
}


/* ==================================================
   16. SELECT OPTIONS
================================================== */

function renderSelects() {
  const templateSelect = document.getElementById('template');

  if (!templateSelect) {
    console.error('ไม่พบ select id="template"');
    return;
  }

  const templates = Array.isArray(state.templates) && state.templates.length > 0
    ? state.templates
    : defaults.templates;

  templateSelect.innerHTML = `
    <option value="">เลือก Template</option>
    ${templates.map(template => `
      <option value="${esc(template.id)}">
        ${esc(template.name)} — ${esc(template.desc)}
      </option>
    `).join('')}
  `;

  console.log('Template ที่โหลด:', templates);
}


/* ==================================================
   17. IMPORT / EXPORT
================================================== */

// ส่งออกข้อมูลสำรอง
function exportData() {

  const backup = {
    state: state,
    items: items
  };

  const blob = new Blob(
    [JSON.stringify(backup, null, 2)],
    { type: 'application/json' }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');

  link.href = url;
  link.download = 'spine-label-backup.json';

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);

  notify('ส่งออกข้อมูลสำรองแล้ว');
}


// เปิดหน้าต่างเลือกไฟล์
function openImportFile() {

  const input = $('importFile');

  if (input) {
    input.click();
  }
}


// นำเข้าข้อมูลสำรอง
async function importData(event) {

  try {

    const file = event.target.files?.[0];

    if (!file) return;

    const data = JSON.parse(await file.text());

    // รองรับทั้งไฟล์สำรองรูปแบบใหม่และรูปแบบเดิม
    const importedState = data.state || data;

    if (
      !Array.isArray(importedState.templates) ||
      !Array.isArray(importedState.locations)
    ) {
      throw new Error('Invalid data');
    }

    state = {
      templates: importedState.templates,
      locations: importedState.locations
    };

    // กู้คืนรายการ Label หากมีอยู่ในไฟล์
    if (Array.isArray(data.items)) {
      items = data.items;
      saveAutoSave();
    }

    save();

    renderSelects();
    renderLocations();
    renderTemplates();
    renderColors();
    renderRows();
    updatePreview();

    notify('นำเข้าข้อมูลสำรองแล้ว');

  } catch (error) {

    console.error('Import error:', error);
    notify('ไฟล์ไม่ถูกต้องหรือรูปแบบไม่รองรับ');

  }

  event.target.value = '';
}


/* ==================================================
   18. EVENT LISTENERS
================================================== */

// ปุ่มต่าง ๆ
on('addTemplate', 'click', addTemplateModal);
on('saveLocation', 'click', addLocation);
on('addLabel', 'click', addLabel);
on('resetForm', 'click', resetForm);
on('printBtn', 'click', () => {
  printItems(items);
});
on('clearAll', 'click', clearAll);
on('exportData', 'click', exportData);
on('importDataBtn', 'click', openImportFile);
on('importFile', 'change', importData);
on('closeModal', 'click', closeModal);
on('cancelModal', 'click', closeModal);

// แจ้งเตือนเมื่อตัวอักษรยังไม่มีสี
on('topLetter', 'input', () => {
  checkLetterColor('topLetter');
});

on('bottomLetter', 'input', () => {
  checkLetterColor('bottomLetter');
});

// เปลี่ยนตัวอักษรแถบบนตาม Template
on('template', 'change', applyTemplateLetter);

// อัปเดต Preview
[
  'template',
  'barcode',
  'callNumber',
  'copyNo',
  'other',
  'topLetter',
  'bottomLetter'
].forEach(id => {

  on(id, 'input', updatePreview);
  on(id, 'change', updatePreview);

});


// เมนูเปลี่ยนหน้า
document.querySelectorAll('.nav button').forEach(button => {

  button.addEventListener('click', () => {
    showPage(button.dataset.page);
  });

});

/* ==================================================
   19. INITIALIZATION
================================================== */

function init() {

  renderSelects();

  applyTemplateLetter();

  updatePreview();

  // แสดงรายการที่กู้คืนจาก Local Storage
  renderRows();

  console.log('Spine Label Generator initialized');
}


// เริ่มทำงานหลัง HTML โหลดเสร็จ
if (document.readyState === 'loading') {

  document.addEventListener('DOMContentLoaded', init);

} else {

  init();

}


// ลบ TCDC Bangkok ออกจาก Location เดิม
state.locations = state.locations.filter(
  location => !location.includes('TCDC Bangkok')
);

save();


