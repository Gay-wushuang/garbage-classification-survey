(() => {
  'use strict';

  /*
   * Data collection:
   * 1. Google Sheets: paste your deployed Apps Script web app URL below and keep type as "google-script".
   * 2. Formspree/Getform/Basin: set type to "form-data" and paste the endpoint.
   * Leave endpoint empty only for local layout testing.
   */
  const COLLECTOR = {
    type: 'google-script',
    endpoint: 'https://script.google.com/macros/s/AKfycbxKSnoux611LGGsCzO1G5QAw7fzyD32uoy6LrXzK45uux6CI8afmTyrWxatQ6LlBZHN_Q/exec'
  };

  const sections = [
    {
      title: '基础信息',
      description: '仅用于分组统计，不涉及可识别个人身份的信息。',
      questions: [
        {
          id: 'q1_gender',
          label: '您的性别是？',
          type: 'radio',
          required: true,
          options: [
            ['male', '男'],
            ['female', '女'],
            ['other', '不便透露']
          ]
        },
        {
          id: 'q2_age',
          label: '您的年龄段是？',
          type: 'radio',
          required: true,
          options: [
            ['under18', '18 岁以下'],
            ['18-30', '18-30 岁'],
            ['31-45', '31-45 岁'],
            ['46-60', '46-60 岁'],
            ['over60', '60 岁以上']
          ]
        },
        {
          id: 'q3_residence_years',
          label: '您在鄠邑区的居住时长是？',
          type: 'radio',
          required: true,
          options: [
            ['under1', '1 年以下'],
            ['1-3', '1-3 年'],
            ['3-5', '3-5 年'],
            ['over5', '5 年以上']
          ]
        },
        {
          id: 'q4_area_type',
          label: '您的居住区域类型是？',
          type: 'radio',
          required: true,
          options: [
            ['urban', '城市社区'],
            ['town', '乡镇'],
            ['rural', '农村']
          ]
        }
      ]
    },
    {
      title: '认知与态度',
      description: '了解居民对垃圾分类政策、标准和重要性的认知情况。',
      questions: [
        {
          id: 'q5_knowledge_level',
          label: '您是否了解西安市生活垃圾分类的具体分类标准？',
          type: 'radio',
          required: true,
          options: [
            ['very_high', '非常了解'],
            ['high', '比较了解'],
            ['medium', '一般了解'],
            ['low', '不太了解'],
            ['very_low', '完全不了解']
          ]
        },
        {
          id: 'q6_category',
          label: '您知道生活垃圾分为哪几类吗？',
          type: 'checkbox',
          required: true,
          options: [
            ['recyclable', '可回收物'],
            ['hazardous', '有害垃圾'],
            ['kitchen', '厨余垃圾'],
            ['other', '其他垃圾']
          ]
        },
        {
          id: 'q7_info_source',
          label: '您主要通过哪些渠道了解垃圾分类知识？',
          type: 'checkbox',
          required: true,
          options: [
            ['community', '社区宣传'],
            ['school', '学校教育'],
            ['media', '网络媒体'],
            ['friends', '亲友交流'],
            ['other', '其他渠道']
          ]
        },
        {
          id: 'q8_importance',
          label: '您认为垃圾分类对环境保护的重要性如何？',
          type: 'radio',
          required: true,
          options: [
            ['very_important', '非常重要'],
            ['important', '重要'],
            ['medium', '一般'],
            ['not_important', '不重要'],
            ['not_at_all', '完全不重要']
          ]
        }
      ]
    },
    {
      title: '行为与习惯',
      description: '关注家庭实际执行情况和当前推进中的主要困难。',
      questions: [
        {
          id: 'q9_implementation',
          label: '您家中是否已经实行垃圾分类？',
          type: 'radio',
          required: true,
          options: [
            ['yes', '是'],
            ['partial', '部分实行'],
            ['no', '否']
          ]
        },
        {
          id: 'q10_behavior',
          label: '您平时投放垃圾时是否会主动进行分类？',
          type: 'radio',
          required: true,
          options: [
            ['always', '总是会'],
            ['often', '经常会'],
            ['sometimes', '偶尔会'],
            ['rarely', '很少会'],
            ['never', '从不会']
          ]
        },
        {
          id: 'q11_difficulty',
          label: '您认为当前垃圾分类实施中最大的困难是什么？',
          type: 'radio',
          required: true,
          options: [
            ['standards', '分类标准不清楚'],
            ['facilities', '投放设施不完善'],
            ['supervision', '缺少监督与引导'],
            ['habit', '生活习惯难以改变'],
            ['other', '其他原因']
          ]
        },
        {
          id: 'q12_willingness',
          label: '如果社区开展垃圾分类宣传活动，您愿意参加吗？',
          type: 'radio',
          required: true,
          options: [
            ['very_willing', '非常愿意'],
            ['willing', '愿意'],
            ['neutral', '一般'],
            ['unwilling', '不愿意'],
            ['very_unwilling', '非常不愿意']
          ]
        }
      ]
    },
    {
      title: '开放建议',
      description: '可补充您对鄠邑区垃圾分类工作的看法。',
      questions: [
        {
          id: 'suggestions',
          label: '您对鄠邑区垃圾分类工作有什么建议或意见？',
          type: 'textarea',
          required: false,
          maxLength: 500,
          placeholder: '例如：宣传方式、设施配置、监督引导、奖励机制等。'
        }
      ]
    }
  ];

  const state = {
    requiredIds: [],
    isSubmitting: false
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  function escapeHtml(value) {
    return String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  function renderSurvey() {
    const target = $('#question-sections');
    let questionNumber = 1;

    target.innerHTML = sections.map((section, sectionIndex) => {
      const questionsHtml = section.questions.map((question) => {
        const currentNumber = questionNumber++;
        if (question.required) state.requiredIds.push(question.id);

        return `
          <div class="question" data-question-id="${question.id}" data-required="${question.required}">
            <label class="question__label" ${question.type === 'textarea' ? `for="${question.id}"` : ''}>
              <span class="question__number">${currentNumber}</span>
              ${escapeHtml(question.label)}
              ${question.required ? '<span class="required">*</span>' : '<span class="optional">选填</span>'}
            </label>
            ${renderQuestionControl(question)}
            <p class="field-error" id="error-${question.id}" aria-live="polite"></p>
          </div>
        `;
      }).join('');

      return `
        <fieldset class="section-block">
          <legend>
            <span>${String(sectionIndex + 1).padStart(2, '0')}</span>
            ${escapeHtml(section.title)}
          </legend>
          <p class="section-block__desc">${escapeHtml(section.description)}</p>
          ${questionsHtml}
        </fieldset>
      `;
    }).join('');
  }

  function renderQuestionControl(question) {
    if (question.type === 'textarea') {
      return `
        <textarea
          id="${question.id}"
          name="${question.id}"
          rows="5"
          maxlength="${question.maxLength || 500}"
          placeholder="${escapeHtml(question.placeholder || '')}"
        ></textarea>
        <div class="char-count"><span id="${question.id}-count">0</span>/${question.maxLength || 500}</div>
      `;
    }

    const groupRole = question.type === 'radio' ? 'radiogroup' : 'group';
    const inputName = question.type === 'checkbox' ? `${question.id}[]` : question.id;

    const options = question.options.map(([value, text]) => `
      <label class="option">
        <input
          type="${question.type}"
          name="${inputName}"
          value="${escapeHtml(value)}"
          aria-describedby="error-${question.id}"
        >
        <span class="option__control" aria-hidden="true"></span>
        <span>${escapeHtml(text)}</span>
      </label>
    `).join('');

    return `<div class="options options--${question.type}" role="${groupRole}">${options}</div>`;
  }

  function getQuestionValue(questionId) {
    const inputs = $$(`[name="${questionId}"], [name="${questionId}[]"]`);
    const textarea = $(`#${questionId}`);

    if (textarea) return textarea.value.trim();
    if (!inputs.length) return '';
    if (inputs[0].type === 'checkbox') {
      return inputs.filter((input) => input.checked).map((input) => input.value);
    }
    return inputs.find((input) => input.checked)?.value || '';
  }

  function clearError(question) {
    question.classList.remove('question--error');
    const error = $('.field-error', question);
    if (error) error.textContent = '';
  }

  function showError(question, message) {
    question.classList.add('question--error');
    const error = $('.field-error', question);
    if (error) error.textContent = message;
  }

  function validateSurvey() {
    let firstInvalid = null;

    $$('.question').forEach(clearError);

    state.requiredIds.forEach((id) => {
      const question = $(`[data-question-id="${id}"]`);
      const value = getQuestionValue(id);
      const isEmpty = Array.isArray(value) ? value.length === 0 : value === '';

      if (isEmpty) {
        showError(question, '请完成此题后再提交。');
        if (!firstInvalid) firstInvalid = question;
      }
    });

    if (firstInvalid) {
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }

    return true;
  }

  function collectPayload() {
    const payload = {};

    sections.flatMap((section) => section.questions).forEach((question) => {
      payload[question.id] = getQuestionValue(question.id);
    });

    payload.survey_title = $('input[name="survey_title"]').value;
    payload.submitted_at = new Date().toISOString();
    payload.user_agent = navigator.userAgent;
    payload.page_url = location.href;

    $('#submitted-at').value = payload.submitted_at;
    return payload;
  }

  function setSubmitting(isSubmitting) {
    state.isSubmitting = isSubmitting;
    const button = $('#submit-btn');
    button.disabled = isSubmitting;
    button.classList.toggle('submit-btn--loading', isSubmitting);
  }

  function setMessage(message, tone = 'neutral') {
    const target = $('#form-message');
    target.textContent = message;
    target.dataset.tone = tone;
  }

  async function submitPayload(payload) {
    if (!COLLECTOR.endpoint) {
      throw new Error('尚未配置数据收集地址。请在 script.js 中填写 COLLECTOR.endpoint。');
    }

    if (COLLECTOR.type === 'form-data') {
      const formData = new FormData();
      Object.entries(payload).forEach(([key, value]) => {
        formData.append(key, Array.isArray(value) ? value.join(', ') : value);
      });

      const response = await fetch(COLLECTOR.endpoint, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' }
      });

      if (!response.ok) throw new Error('提交失败，请稍后重试。');
      return;
    }

    await fetch(COLLECTOR.endpoint, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
  }

  function updateProgress() {
    const finished = state.requiredIds.filter((id) => {
      const value = getQuestionValue(id);
      return Array.isArray(value) ? value.length > 0 : value !== '';
    }).length;
    const total = state.requiredIds.length;
    const percent = total ? Math.round((finished / total) * 100) : 0;

    $('#progress-text').textContent = `${finished}/${total}`;
    $('#progress-fill').style.width = `${percent}%`;
  }

  function updateCollectorStatus() {
    const target = $('#collector-status');
    if (COLLECTOR.endpoint) {
      target.textContent = '数据收集已配置';
      target.dataset.ready = 'true';
    } else {
      target.textContent = '本地预览模式：请部署前配置数据收集地址';
      target.dataset.ready = 'false';
    }
  }

  function showSuccess() {
    $('#survey-form').hidden = true;
    $('#success-panel').hidden = false;
    $('#success-panel').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function bindEvents() {
    const form = $('#survey-form');

    form.addEventListener('change', (event) => {
      const question = event.target.closest('.question');
      if (question) clearError(question);
      updateProgress();
    });

    form.addEventListener('input', (event) => {
      const textarea = event.target.closest('textarea');
      if (!textarea) return;
      const count = $(`#${textarea.id}-count`);
      if (count) count.textContent = textarea.value.length;
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (state.isSubmitting || !validateSurvey()) return;

      const payload = collectPayload();
      setSubmitting(true);
      setMessage('正在提交，请稍候...', 'neutral');

      try {
        await submitPayload(payload);
        setMessage('');
        showSuccess();
      } catch (error) {
        setMessage(error.message || '提交失败，请稍后重试。', 'error');
      } finally {
        setSubmitting(false);
      }
    });

    $('#restart-btn').addEventListener('click', () => {
      form.reset();
      $('#success-panel').hidden = true;
      form.hidden = false;
      updateProgress();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function init() {
    renderSurvey();
    bindEvents();
    updateProgress();
    updateCollectorStatus();
  }

  init();
})();
