// pages/contact-edit/contact-edit.js
const { contacts } = require('../../utils/db')
const {
  formatFuzzyDate,
  getLunarMonthLabels,
  getLunarDayLabels,
  convertPickerDate
} = require('../../utils/date')
const {
  DEFAULT_FOLLOW_REMINDERS,
  normalizeFollowReminderOptions,
  normalizeFollowReminderValues,
  buildFollowReminderSelectionState,
  hasFollowReminderSelection,
  serializeFollowReminderPayload
} = require('../../utils/follow-reminder')
const {
  buildHometownDisplay,
  buildHometownPickerState,
  getCityOptions,
  getDistrictOptions
} = require('../../utils/hometown')
const { applyFamilyLink } = require('../../utils/family')
const {
  DEGREE_OPTIONS,
  YEAR_OPTIONS,
  normalizeEducationItem,
  normalizeEducationList,
  buildEducationPayload
} = require('./education')

const GENDER_OPTIONS = [
  { label: '未知', value: 'unknown' },
  { label: '男', value: 'male' },
  { label: '女', value: 'female' }
]

function createDefaultMultiOptionPicker() {
  return { show: false, title: '', options: [], selectedValues: [], selectedMap: {}, displayStr: '' }
}

Page({
  data: {
    isEdit: false,
    contactId: null,
    familySourceId: '',
    familyRelationType: '',
    form: {
      name: '',
      nickname: '',
      gender: 'unknown',
      relationship: '',
      hometown: '',
      tags: [],
      bio: '',
      education: [],
      birthday: { date: '', isLunar: false },
      follow_reminder_date: '',
      follow_reminder_dates: [],
      birth_order: null
    },
    tagInput: '',
    genderOptions: GENDER_OPTIONS,
    degreeOptions: DEGREE_OPTIONS,
    educationYearOptions: YEAR_OPTIONS,
    avatar: '',
    avatarUploading: false,
    saving: false,
    genderDisplay: '未知',
    hometownPicker: { show: false, value: [0, 0, 0], displayStr: '', provinceOptions: [], cityOptions: [], districtOptions: [] },
    birthdayDisplay: '',
    bdPicker: { show: false, value: [3, 0], hasYear: false, isLunar: false, displayStr: '' },
    optionPicker: { show: false, title: '', value: [0], displayStr: '', options: [], target: '', meta: {} },
    bdYearList: [],
    bdMonthList: ['01月','02月','03月','04月','05月','06月','07月','08月','09月','10月','11月','12月'],
    bdDayList: [],
    followReminderOptions: [],
    followReminderDisplay: '',
    followReminderSelected: false,
    multiOptionPicker: createDefaultMultiOptionPicker(),
    followReminderLoading: false
  },

  async onLoad(options) {
    this.loadFollowReminderOptions()
    this.setData({
      familySourceId: options.familySourceId || '',
      familyRelationType: options.familyRelationType || ''
    })
    if (options.id) {
      this.setData({ isEdit: true, contactId: options.id })
      try {
        const res = await contacts.get(options.id)
        const c = res.data
        const bd = c.birthday || { date: '', isLunar: false }
        this.setData({
          followReminderDisplay: buildFollowReminderSelectionState(this.data.followReminderOptions, c).displayStr,
          followReminderSelected: hasFollowReminderSelection(c),
          form: {
            name: c.name || '',
            nickname: c.nickname || '',
            gender: c.gender || 'unknown',
            relationship: c.relationship || '',
            hometown: c.hometown || '',
            tags: c.tags || [],
            bio: typeof c.bio === 'string' ? c.bio
              : Array.isArray(c.notes) ? c.notes.map(n => n.key + '：' + n.value).join('\n')
              : '',
            education: normalizeEducationList(c.education),
            birthday: bd,
            follow_reminder_date: c.follow_reminder_date || '',
            follow_reminder_dates: normalizeFollowReminderValues(c),
            birth_order: c.birth_order || null
          },
          avatar: c.avatar || '',
          genderDisplay: this.getGenderLabel(c.gender || 'unknown'),
          hometownPicker: { ...buildHometownPickerState(c.hometown || ''), show: false },
          birthdayDisplay: formatFuzzyDate(bd.date, bd.isLunar)
        })
        wx.setNavigationBarTitle({ title: '编辑联系人' })
      } catch (e) {
        wx.showToast({ title: '加载失败', icon: 'none' })
        wx.navigateBack()
      }
    } else {
      this.setData({
        hometownPicker: { ...buildHometownPickerState(''), show: false },
        followReminderDisplay: '',
        followReminderSelected: false
      })
      wx.setNavigationBarTitle({ title: '新建联系人' })
    }
  },

  onShow() {
    this.loadFollowReminderOptions()
  },

  loadFollowReminderOptions() {
    const stored = wx.getStorageSync('followReminderDates')
    const followReminderOptions = normalizeFollowReminderOptions(
      Array.isArray(stored) && stored.length ? stored : DEFAULT_FOLLOW_REMINDERS
    )
    this.setData({
      followReminderOptions,
      followReminderDisplay: buildFollowReminderSelectionState(followReminderOptions, this.data.form.follow_reminder_dates).displayStr,
      followReminderSelected: hasFollowReminderSelection(this.data.form.follow_reminder_dates)
    })
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field
    let value = e.detail.value
    if (field === 'birth_order') {
      value = value ? parseInt(value, 10) : null
    }
    this.setData({ [`form.${field}`]: value })
  },

  getGenderLabel(value) {
    const found = (this.data.genderOptions || []).find(item => item.value === value)
    return found ? found.label : '未知'
  },

  openHometownPicker() {
    this.setData({
      hometownPicker: {
        ...buildHometownPickerState(this.data.form.hometown),
        show: true
      }
    })
  },

  closeHometownPicker() {
    this.setData({ 'hometownPicker.show': false })
  },

  onHometownPickerChange(e) {
    const prevValue = this.data.hometownPicker.value || [0, 0, 0]
    let [provinceIndex, cityIndex, districtIndex] = e.detail.value
    const provinceOptions = this.data.hometownPicker.provinceOptions || []
    const provinceCode = provinceOptions[provinceIndex] ? provinceOptions[provinceIndex].value : ''

    if (provinceIndex !== prevValue[0]) {
      cityIndex = 0
      districtIndex = 0
    }

    const cityOptions = getCityOptions(provinceCode)
    const cityCode = cityOptions[cityIndex] ? cityOptions[cityIndex].value : ''

    if (cityIndex !== prevValue[1]) {
      districtIndex = 0
    }

    const districtOptions = getDistrictOptions(cityCode)
    if (districtIndex >= districtOptions.length) {
      districtIndex = 0
    }

    const value = [provinceIndex, cityIndex, districtIndex]
    const displayStr = buildHometownDisplay(provinceOptions, cityOptions, districtOptions, value)
    this.setData({
      hometownPicker: {
        ...this.data.hometownPicker,
        value,
        cityOptions,
        districtOptions,
        displayStr
      }
    })
  },

  confirmHometownPicker() {
    const { provinceOptions, cityOptions, districtOptions, value } = this.data.hometownPicker
    const hometown = buildHometownDisplay(provinceOptions, cityOptions, districtOptions, value)
    this.setData({
      'form.hometown': hometown,
      'hometownPicker.show': false,
      'hometownPicker.displayStr': hometown
    })
  },

  openOptionPicker({ title, options, selectedValue, target, meta = {} }) {
    const idx = options.findIndex(item => item.value === selectedValue)
    const value = [idx >= 0 ? idx : 0]
    const picked = options[value[0]]
    this.setData({
      optionPicker: {
        show: true,
        title,
        options,
        target,
        meta,
        value,
        displayStr: picked ? picked.label : ''
      }
    })
  },

  closeOptionPicker() {
    this.setData({ 'optionPicker.show': false })
  },

  onOptionPickerChange(e) {
    const value = e.detail.value
    const picked = this.data.optionPicker.options[value[0]]
    this.setData({
      'optionPicker.value': value,
      'optionPicker.displayStr': picked ? picked.label : ''
    })
  },

  confirmOptionPicker() {
    const { optionPicker } = this.data
    const picked = optionPicker.options[optionPicker.value[0]]
    if (!picked) {
      this.closeOptionPicker()
      return
    }

    if (optionPicker.target === 'gender') {
      this.setData({
        'form.gender': picked.value,
        genderDisplay: picked.label,
        'optionPicker.show': false
      })
      return
    }

    if (optionPicker.target === 'education_degree') {
      const { index } = optionPicker.meta
      this.setData({
        [`form.education[${index}].degree`]: picked.value,
        [`form.education[${index}].degreeIndex`]: optionPicker.value[0],
        'optionPicker.show': false
      })
      return
    }

    if (optionPicker.target === 'education_year') {
      const { index, field, indexField } = optionPicker.meta
      this.setData({
        [`form.education[${index}].${field}`]: picked.value,
        [`form.education[${index}].${indexField}`]: optionPicker.value[0],
        'optionPicker.show': false
      })
    }
  },

  openGenderPicker() {
    this.openOptionPicker({
      title: '选择性别',
      options: this.data.genderOptions,
      selectedValue: this.data.form.gender,
      target: 'gender'
    })
  },

  onTagInput(e) {
    this.setData({ tagInput: e.detail.value })
  },

  addTag() {
    const tag = this.data.tagInput.trim()
    if (!tag || this.data.form.tags.includes(tag)) return
    this.setData({
      'form.tags': [...this.data.form.tags, tag],
      tagInput: ''
    })
  },

  removeTag(e) {
    const idx = e.currentTarget.dataset.index
    const tags = [...this.data.form.tags]
    tags.splice(idx, 1)
    this.setData({ 'form.tags': tags })
  },

  addEducation() {
    this.setData({
      'form.education': [...this.data.form.education, normalizeEducationItem()]
    })
  },

  onEducationChange(e) {
    const { index, field } = e.currentTarget.dataset
    let value = e.detail.value
    if (field === 'year_start' || field === 'year_end') {
      value = value ? parseInt(value, 10) : null
    }
    this.setData({ [`form.education[${index}].${field}`]: value })
  },

  openEducationDegreePicker(e) {
    const { index } = e.currentTarget.dataset
    const item = this.data.form.education[index] || {}
    this.openOptionPicker({
      title: '选择学历/阶段',
      options: this.data.degreeOptions.map(option => ({ label: option, value: option })),
      selectedValue: item.degree,
      target: 'education_degree',
      meta: { index }
    })
  },

  openEducationYearPicker(e) {
    const { index, field } = e.currentTarget.dataset
    const item = this.data.form.education[index] || {}
    const selectedValue = item[field]
    const indexField = field === 'year_start' ? 'yearStartIndex' : 'yearEndIndex'
    this.openOptionPicker({
      title: field === 'year_start' ? '选择入学年份' : '选择毕业年份',
      options: this.data.educationYearOptions.map(option => ({ label: option, value: parseInt(option, 10) })),
      selectedValue,
      target: 'education_year',
      meta: { index, field, indexField }
    })
  },

  removeEducation(e) {
    const idx = e.currentTarget.dataset.index
    const education = [...this.data.form.education]
    education.splice(idx, 1)
    this.setData({ 'form.education': education })
  },

  // 生日滚轮选择器
  _buildYearList() {
    const cur = new Date().getFullYear()
    const list = []
    for (let y = 1900; y <= cur; y++) list.push(`${y}年`)
    return list
  },

  _buildDayList() {
    const list = []
    for (let d = 1; d <= 31; d++) list.push(`${String(d).padStart(2, '0')}日`)
    return list
  },

  _buildMonthList(isLunar) {
    if (isLunar) return getLunarMonthLabels()
    return ['01月','02月','03月','04月','05月','06月','07月','08月','09月','10月','11月','12月']
  },

  _buildPickerLists(isLunar) {
    return {
      bdMonthList: this._buildMonthList(isLunar),
      bdDayList: isLunar ? getLunarDayLabels() : this._buildDayList()
    }
  },

  _bdDisplayStr(hasYear, value, yearList, monthList, dayList) {
    const y = hasYear ? (yearList[value[0]] || '') : ''
    const m = hasYear ? (monthList[value[1]] || '') : (monthList[value[0]] || '')
    const d = hasYear ? (dayList[value[2]] || '') : (dayList[value[1]] || '')
    return y + m + d
  },

  openBirthdayPicker() {
    const bdYearList = this._buildYearList()
    const bd = this.data.form.birthday || { date: '', isLunar: false }
    const { bdMonthList, bdDayList } = this._buildPickerLists(!!bd.isLunar)

    let monthIdx = 3, dayIdx = 0, yearIdx = bdYearList.length - 1, hasYear = false
    if (bd.date) {
      const parts = bd.date.split('-').map(Number)
      if (parts.length === 3) {
        const [y, m, d] = parts
        if (m > 0) monthIdx = Math.min(m - 1, 11)
        if (d > 0) dayIdx = Math.min(d - 1, 30)
        if (y > 0) { hasYear = true; yearIdx = Math.max(0, y - 1900) }
      }
    }

    const value = hasYear ? [yearIdx, monthIdx, dayIdx] : [monthIdx, dayIdx]
    const displayStr = this._bdDisplayStr(hasYear, value, bdYearList, bdMonthList, bdDayList)

    this.setData({
      bdYearList, bdDayList,
      bdPicker: { show: true, value, hasYear, isLunar: bd.isLunar || false, displayStr }
    })
  },

  closeBirthdayPicker() {
    this.setData({ 'bdPicker.show': false })
  },

  onBdPickerChange(e) {
    const value = e.detail.value
    const { bdPicker, bdYearList, bdMonthList, bdDayList } = this.data
    const displayStr = this._bdDisplayStr(bdPicker.hasYear, value, bdYearList, bdMonthList, bdDayList)
    this.setData({ 'bdPicker.value': value, 'bdPicker.displayStr': displayStr })
  },

  onBdLunarChange(e) {
    const targetIsLunar = e.detail.value
    const { bdPicker, bdYearList } = this.data
    const oldValue = bdPicker.value || []
    const hasYear = bdPicker.hasYear
    const currentYear = new Date().getFullYear()
    let year = hasYear ? parseInt(bdYearList[oldValue[0]], 10) : 0
    let month = hasYear ? oldValue[1] + 1 : oldValue[0] + 1
    let day = hasYear ? oldValue[2] + 1 : oldValue[1] + 1

    const converted = convertPickerDate({
      year,
      month,
      day,
      isLunar: !!bdPicker.isLunar,
      targetIsLunar,
      fallbackYear: currentYear
    })
    if (hasYear) year = converted.year
    month = converted.month
    day = converted.day

    const { bdMonthList, bdDayList } = this._buildPickerLists(targetIsLunar)
    const safeMonth = Math.min(Math.max(month, 1), bdMonthList.length)
    const safeDay = Math.min(Math.max(day, 1), bdDayList.length)
    const value = hasYear
      ? [Math.max(0, year - 1900), safeMonth - 1, safeDay - 1]
      : [safeMonth - 1, safeDay - 1]
    const displayStr = this._bdDisplayStr(hasYear, value, bdYearList, bdMonthList, bdDayList)

    this.setData({
      bdMonthList,
      bdDayList,
      'bdPicker.isLunar': targetIsLunar,
      'bdPicker.value': value,
      'bdPicker.displayStr': displayStr
    })
  },

  onBdHasYearChange(e) {
    const hasYear = e.detail.value
    const { bdPicker, bdYearList, bdMonthList, bdDayList } = this.data
    const old = bdPicker.value
    const defaultYearIdx = bdYearList.length - 1
    const newValue = hasYear
      ? [defaultYearIdx, old[0], old[1]]   // 加年份列
      : [old[1], old[2]]                    // 去年份列
    const displayStr = this._bdDisplayStr(hasYear, newValue, bdYearList, bdMonthList, bdDayList)
    this.setData({ 'bdPicker.hasYear': hasYear, 'bdPicker.value': newValue, 'bdPicker.displayStr': displayStr })
  },

  confirmBirthday() {
    const { bdPicker, bdYearList } = this.data
    const { value, hasYear, isLunar } = bdPicker
    let year = 0, month, day
    if (hasYear) {
      year = parseInt(bdYearList[value[0]], 10)
      month = value[1] + 1
      day = value[2] + 1
    } else {
      month = value[0] + 1
      day = value[1] + 1
    }
    const dateStr = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    const birthdayDisplay = formatFuzzyDate(dateStr, isLunar)
    this.setData({
      'form.birthday': { date: dateStr, isLunar },
      birthdayDisplay,
      'bdPicker.show': false
    })
  },

  async onFocusTap() {
    const options = this.data.followReminderOptions || []
    const selectionState = buildFollowReminderSelectionState(options, this.data.form.follow_reminder_dates)
    if (!options.length) return
    this.setData({
      multiOptionPicker: {
        show: true,
        title: '选择关注提醒',
        options,
        selectedValues: selectionState.selectedValues,
        selectedMap: selectionState.selectedMap,
        displayStr: selectionState.displayStr
      }
    })
  },

  closeMultiOptionPicker() {
    this.setData({ multiOptionPicker: createDefaultMultiOptionPicker() })
  },

  toggleMultiOption(e) {
    const { value } = e.currentTarget.dataset
    const selectedValues = [...(this.data.multiOptionPicker.selectedValues || [])]
    const idx = selectedValues.indexOf(value)
    if (idx >= 0) {
      selectedValues.splice(idx, 1)
    } else {
      selectedValues.push(value)
    }
    const selectionState = buildFollowReminderSelectionState(this.data.followReminderOptions, selectedValues)
    this.setData({
      'multiOptionPicker.selectedValues': selectionState.selectedValues,
      'multiOptionPicker.selectedMap': selectionState.selectedMap,
      'multiOptionPicker.displayStr': selectionState.displayStr
    })
  },

  confirmMultiOptionPicker() {
    const selectedValues = normalizeFollowReminderValues(this.data.multiOptionPicker.selectedValues)
    const payload = serializeFollowReminderPayload(selectedValues)
    const selectionState = buildFollowReminderSelectionState(this.data.followReminderOptions, payload.follow_reminder_dates)
    this.setData({
      'form.follow_reminder_dates': payload.follow_reminder_dates,
      'form.follow_reminder_date': payload.follow_reminder_date,
      followReminderDisplay: selectionState.displayStr,
      followReminderSelected: hasFollowReminderSelection(payload.follow_reminder_dates),
      multiOptionPicker: createDefaultMultiOptionPicker()
    })
  },

  chooseAvatar() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempPath = res.tempFiles[0].tempFilePath
        const cloudPath = `avatars/${Date.now()}_${Math.random().toString(36).slice(2)}.jpg`
        this.setData({ avatarUploading: true })
        wx.cloud.uploadFile({
          cloudPath,
          filePath: tempPath,
          success: (r) => {
            this.setData({ avatar: r.fileID })
          },
          fail: () => {
            wx.showToast({ title: '头像上传失败', icon: 'none' })
          },
          complete: () => {
            this.setData({ avatarUploading: false })
          }
        })
      },
      fail: () => {
        wx.showToast({ title: '选择图片失败', icon: 'none' })
      }
    })
  },

  async save() {
    const { form, isEdit, contactId } = this.data
    if (!form.name.trim()) {
      wx.showToast({ title: '姓名不能为空', icon: 'none' })
      return
    }
    if (this.data.avatarUploading) {
      wx.showToast({ title: '头像上传中，请稍候', icon: 'none' })
      return
    }
    this.setData({ saving: true })
    try {
      const payload = {
        ...form,
        education: buildEducationPayload(form.education),
        ...serializeFollowReminderPayload(form.follow_reminder_dates),
        avatar: this.data.avatar
      }
      delete payload.important_dates
      delete payload.care_interval_days

      if (isEdit) {
        await contacts.update(contactId, payload)
      } else {
        const createRes = await contacts.create({
          ...payload,
          photos: [],
          parent_id: null,
          last_interaction_at: null
        })
        if (this.data.familySourceId && this.data.familyRelationType && createRes && createRes._id) {
          await applyFamilyLink({
            sourceContactId: this.data.familySourceId,
            targetContactId: createRes._id,
            relationType: this.data.familyRelationType
          })
        }
      }
      wx.navigateBack()
    } catch (e) {
      wx.showToast({ title: '保存失败', icon: 'none' })
    } finally {
      this.setData({ saving: false })
    }
  }
})
