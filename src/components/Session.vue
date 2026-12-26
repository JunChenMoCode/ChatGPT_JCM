<template>
  <div class="person-card" :class="{ activeCard: sessionInfo.id === pcCurrent }">
    <div class="info">
      <div class="info-detail">
        <div class="detail" :title="sessionInfo.title">{{ displayTitle }}</div>
      </div>
      <span
        class="delete-btn el-icon-delete"
        :title="$t('session.delete_item')"
        @click.stop="handleDelete"
      ></span>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SessionCard',
  props: {
    sessionInfo: {
      type: Object,
      default: () => ({}),
    },
    pcCurrent: {
      type: [String, Number],
      default: '',
    },
  },
  computed: {
    /**
     * 安全截取过长的会话标题，避免撑破侧边栏卡片
     * @returns {string}
     */
    displayTitle() {
      const title = (this.sessionInfo && this.sessionInfo.title) || ''
      return title.length > 36 ? `${title.slice(0, 36)}...` : title
    },
  },
  methods: {
    /**
     * 向父组件派发删除当前历史会话的事件
     */
    handleDelete() {
      this.$emit('delete', this.sessionInfo.id)
    },
  },
}
</script>

<style lang="scss" scoped>
.person-card {
  width: 100%;
  min-height: 54px;
  border-radius: 10px;
  background-color: rgb(50, 54, 68);
  position: relative;
  margin: 14px 0;
  cursor: pointer;

  .info {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 14px;
    box-sizing: border-box;

    .info-detail {
      flex: 1;
      overflow: hidden;

      .detail {
        color: #fff;
        font-size: 14px;
        line-height: 1.4;
        word-break: break-word;
      }
    }

    .delete-btn {
      margin-left: 8px;
      color: rgba(255, 255, 255, 0.55);
      font-size: 15px;
      transition: color 0.2s;

      &:hover {
        color: #ff6b6b;
      }
    }
  }

  &:hover,
  &.activeCard {
    background-color: #1d90f5;
    transition: 0.3s;
    box-shadow: 0 0 10px 0 rgba(0, 136, 255, 0.8);
  }
}
</style>
