/**
 * Google Apps Script - 垃圾分类调查问卷数据收集端
 * 
 * 部署步骤：
 * 1. 新建一个 Google Sheet（用于存储数据）
 * 2. 复制该表格的 ID（URL 中 /d/ 和 /edit 之间的字符串）
 * 3. 将下面的 SPREADSHEET_ID 替换为您的表格 ID
 * 4. 部署为 Web 应用（执行身份："我"，访问权限："任何人"）
 */

// ✅ 已配置您的 Google Sheet ID
const SPREADSHEET_ID = '12gmo_U-cXi9d4ZM8blTmizLM1Aj46JVgcY5x6Vd-aqA';
const SHEET_NAME = '问卷数据';

/**
 * 处理 POST 请求（接收问卷数据）
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return createErrorResponse_(400, '请求数据为空');
    }

    const payload = JSON.parse(e.postData.contents);
    
    if (!payload || Object.keys(payload).length === 0) {
      return createErrorResponse_(400, '无效的数据格式');
    }

    const sheet = getSheet_();
    const headers = getHeaders_();

    ensureHeader_(sheet, headers);

    const row = headers.map((key) => {
      const value = payload[key];
      if (Array.isArray(value)) {
        return value.join(', ');
      }
      return value !== undefined && value !== null ? String(value) : '';
    });

    sheet.appendRow(row);

    console.log(`✅ 数据写入成功 - 时间: ${payload.submitted_at || new Date().toISOString()}`);
    
    return ContentService
      .createTextOutput(JSON.stringify({ 
        ok: true, 
        message: '数据保存成功',
        timestamp: new Date().toISOString()
      }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    console.error('❌ doPost 错误:', error.message, error.stack);
    return createErrorResponse_(500, `服务器错误: ${error.message}`);
  }
}

/**
 * 处理 GET 请求（用于测试连接）
 */
function doGet(e) {
  try {
    const sheet = getSheet_();
    const rowCount = sheet.getLastRow();
    
    return ContentService
      .createTextOutput(JSON.stringify({
        status: 'ok',
        message: 'Google Apps Script 运行正常',
        spreadsheet: SPREADSHEET_ID,
        sheetName: SHEET_NAME,
        existingRecords: Math.max(0, rowCount - 1), // 减去标题行
        deployedAt: new Date().toISOString(),
        instructions: '此端点仅接受 POST 请求以收集问卷数据'
      }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    console.error('❌ doGet 错误:', error.message);
    return createErrorResponse_(500, `连接失败: ${error.message}`);
  }
}

/**
 * 获取工作表对象
 */
function getSheet_() {
  if (!SPREADSHEET_ID || SPREADSHEET_ID === 'YOUR_SPREADSHEET_ID_HERE') {
    throw new Error('❌ 请先配置 SPREADSHEET_ID！详见脚本顶部的注释说明。');
  }

  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = ss.getSheetByName(SHEET_NAME);
    
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      console.log(`📄 创建新工作表: ${SHEET_NAME}`);
    }
    
    return sheet;
    
  } catch (error) {
    throw new Error(`无法打开 Google Sheet (ID: ${SPREADSHEET_ID})。请检查:\n1. ID 是否正确\n2. 是否有访问权限\n3. 表格是否存在\n\n原始错误: ${error.message}`);
  }
}

/**
 * 获取表头字段列表
 */
function getHeaders_() {
  return [
    'submitted_at',       // 提交时间
    'survey_title',       // 问卷标题
    'q1_gender',          // 性别
    'q2_age',             // 年龄段
    'q3_residence_years', // 居住时长
    'q4_area_type',       // 区域类型
    'q5_knowledge_level', // 了解程度
    'q6_category',        // 垃圾分类知识（多选）
    'q7_info_source',     // 信息渠道（多选）
    'q8_importance',      // 重要性评价
    'q9_implementation',  // 家庭实行情况
    'q10_behavior',       // 主动分类行为
    'q11_difficulty',     // 最大困难
    'q12_willingness',    // 参与意愿
    'suggestions',        // 开放建议
    'page_url',           // 页面 URL
    'user_agent'          // 浏览器信息
  ];
}

/**
 * 确保表头存在（首次运行时创建）
 */
function ensureHeader_(sheet, headers) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    
    // 设置表头样式
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#1f7a4d');
    headerRange.setFontColor('#ffffff');
    
    console.log('✅ 表头已创建');
  }
}

/**
 * 创建错误响应
 */
function createErrorResponse_(statusCode, message) {
  return ContentService
    .createTextOutput(JSON.stringify({
      ok: false,
      error: message,
      statusCode: statusCode,
      timestamp: new Date().toISOString()
    }))
    .setMimeType(ContentService.MimeType.JSON);
}