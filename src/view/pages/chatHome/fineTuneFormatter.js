import { JCMFormatTimestamp, formatFileSize } from '@/util/util'

/**
 * 格式化单个云端文件元数据为 Markdown 展示文本
 * @param {Object} fileRes OpenAI 文件检索接口返回对象
 * @param {Function} t vue-i18n 翻译函数
 * @returns {string} Markdown 文本
 */
export function formatFileDetailMarkdown(fileRes, t) {
  return [
    `${t('index.file_id')}${fileRes.id}`,
    `${t('index.file_name')}${fileRes.filename}`,
    `${t('index.file_size')}${formatFileSize(fileRes.bytes)}`,
    `${t('index.obj')}${fileRes.object || '-'}`,
    `${t('index.status')}${fileRes.status || '-'}`,
    `${t('index.status_des')}${fileRes.status_details || '-'}`,
    `${t('index.target')}${fileRes.purpose || '-'}`,
    `${t('index.file_time')}${JCMFormatTimestamp(fileRes.created_at)}`,
  ].join('  \n')
}

/**
 * 格式化文件列表段为 Markdown 表格（兼容对象数组与字符串 ID 数组）
 * @param {Array} files 文件列表
 * @param {string} titleHeader 有数据时的标题文案
 * @param {string} emptyText 无数据时的占位文案
 * @param {string} tableHead 表头文案
 * @returns {string} Markdown 片段
 */
function buildFilesSection(files, titleHeader, emptyText, tableHead) {
  if (!Array.isArray(files) || files.length === 0) {
    return emptyText
  }
  let section = `${titleHeader}${tableHead}| :------: | :------: | :------: | :------: | :------: |\n`
  files.forEach(item => {
    if (typeof item === 'string') {
      section += `| ${item} | - | - | file | - |\n`
      return
    }
    const sizeText = typeof item.bytes === 'number' ? formatFileSize(item.bytes) : '-'
    section += `| ${item.id || '-'} | ${item.filename || '-'} | ${sizeText} | ${item.object || '-'} | ${item.status || '-'} |\n`
  })
  return section
}

/**
 * 格式化微调任务详情与事件列表为 Markdown 报告（兼容 OpenAI 新旧接口字段）
 * @param {Object} job 微调任务详情对象
 * @param {Array<Object>} events 微调事件列表
 * @param {Function} t vue-i18n 翻译函数
 * @returns {string} Markdown 文本
 */
export function formatFineTuneDetailMarkdown(job, events, t) {
  let content = ''
  content += `${t('index.task_id')}${job.id || '-'}  \n`
  content += `${t('index.task_type')}${job.object || '-'}  \n`
  content += `${t('index.model_type')}${job.model || '-'}  \n`
  content += `${t('index.task_time')}${JCMFormatTimestamp(job.created_at)}  \n`

  const eventList = Array.isArray(events) && events.length > 0
    ? events
    : (Array.isArray(job.events) ? job.events : [])

  if (eventList.length > 0) {
    content += `${t('index.task_list')}${t('index.obj_log_info_time')}| :------: | :------: | :------: | :------: |\n`
    eventList.forEach(evt => {
      content += `| ${evt.object || '-'} | ${evt.level || '-'} | ${evt.message || '-'} | ${JCMFormatTimestamp(evt.created_at)} |\n`
    })
  }

  content += `${t('index.model_id')}${job.fine_tuned_model || '-'}`
  const hyperparams = job.hyperparameters || job.hyperparams || {}
  const hyperKeys = Object.keys(hyperparams)
  if (hyperKeys.length > 0) {
    content += `${t('index.args')}${t('index.item_setting')}| :------: | :------: |\n`
    hyperKeys.forEach(prop => {
      content += `| ${prop} | ${hyperparams[prop]} |\n`
    })
  }

  content += `${t('index.user_group')}${job.organization_id || '-'}`

  const resultFiles = Array.isArray(job.result_files) ? job.result_files : []
  content += buildFilesSection(resultFiles, t('index.results'), t('index.results_null'), t('index.table_head'))

  content += `${t('index.statu')}${job.status || '-'}\n`

  const trainingFiles = Array.isArray(job.training_files)
    ? job.training_files
    : (job.training_file ? [job.training_file] : [])
  content += buildFilesSection(trainingFiles, t('index.files'), t('index.files_null'), t('index.table_head'))

  const validationFiles = Array.isArray(job.validation_files)
    ? job.validation_files
    : (job.validation_file ? [job.validation_file] : [])
  content += buildFilesSection(validationFiles, t('index.verifys'), t('index.verifys_null'), t('index.table_head'))

  content += `${t('index.last_time')}${JCMFormatTimestamp(job.finished_at || job.updated_at || job.created_at)}`
  return content
}
