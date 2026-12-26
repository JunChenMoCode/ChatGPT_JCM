<template>
  <div class="file-card">
    <img :src="fileIconSrc" :alt="displayFileName" />
    <div class="word">
      <span :title="displayFileName">{{ displayFileName }}</span>
      <span>{{ displayFileSize }}</span>
    </div>
  </div>
</template>

<script>
import { formatFileSize } from '@/util/util'

/** 文件类型编号与图标资源的映射表 */
const FILE_ICON_MAP = {
  0: require('@/assets/img/fileImg/unknowfile.png'),
  1: require('@/assets/img/fileImg/word.png'),
  2: require('@/assets/img/fileImg/excel.png'),
  3: require('@/assets/img/fileImg/ppt.png'),
  4: require('@/assets/img/fileImg/pdf.png'),
  5: require('@/assets/img/fileImg/zpi.png'),
  6: require('@/assets/img/fileImg/txt.png'),
}

export default {
  name: 'FileCard',
  props: {
    fileType: {
      type: Number,
      default: 0,
    },
    // 支持原生 File 对象以及导入历史会话后的普通元信息对象
    file: {
      type: [File, Object],
      default: () => ({}),
    },
  },
  computed: {
    /**
     * 获取当前文件对应的图标路径
     * @returns {string}
     */
    fileIconSrc() {
      return FILE_ICON_MAP[this.fileType] || FILE_ICON_MAP[0]
    },

    /**
     * 获取展示用文件名
     * @returns {string}
     */
    displayFileName() {
      return (this.file && this.file.name) || this.$t('file_card.unknown')
    },

    /**
     * 动态格式化真实文件体积，替代原有写死的 154kb
     * @returns {string}
     */
    displayFileSize() {
      const size = this.file && typeof this.file.size === 'number' ? this.file.size : null
      return size !== null ? formatFileSize(size) : this.$t('file_card.unknown')
    },
  },
}
</script>

<style lang="scss" scoped>
.file-card {
  width: 250px;
  height: 100px;
  background-color: rgb(45, 48, 63);
  border-radius: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 10px;
  box-sizing: border-box;
  cursor: pointer;

  &:hover {
    background-color: rgb(33, 36, 54);
  }

  img {
    width: 60px;
    height: 60px;
  }

  .word {
    width: 60%;
    margin-left: 10px;
    overflow: hidden;

    span {
      width: 90%;
      display: inline-block;
      color: #fff;
    }

    span:first-child {
      font-size: 14px;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    span:last-child {
      font-size: 12px;
      color: rgb(180, 180, 180);
    }
  }
}
</style>
