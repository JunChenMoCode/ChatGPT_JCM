<template>
  <div class="role-card" :class="{ activeCard: roleInfo.act === prCurrent }">
    <div class="info">
      <div class="info-detail">
        <div class="name" :title="roleInfo.act">{{ roleInfo.act || '' }}</div>
        <div class="detail" :title="roleInfo.prompt">{{ promptPreview }}</div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'RoleCard',
  props: {
    roleInfo: {
      type: Object,
      default: () => ({}),
    },
    prCurrent: {
      type: String,
      default: '',
    },
  },
  computed: {
    /**
     * 安全截取角色提示词预览文本
     * @returns {string}
     */
    promptPreview() {
      const prompt = (this.roleInfo && this.roleInfo.prompt) || ''
      return prompt.slice(0, 50)
    },
  },
}
</script>

<style lang="scss" scoped>
.role-card {
  width: 100%;
  height: 80px;
  border-radius: 10px;
  background-color: rgb(50, 54, 68);
  position: relative;
  margin: 16px 0;
  cursor: pointer;

  .info {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 90%;
    transform: translate(-50%, -50%);
    overflow: hidden;
    display: flex;

    .info-detail {
      margin-top: 5px;
      margin-left: 12px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      text-overflow: ellipsis;

      .name {
        color: #fff;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        margin-bottom: 5px;
      }

      .detail {
        color: #9aa3b2;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        font-size: 12px;
      }
    }
  }

  &:hover,
  &.activeCard {
    background-color: #1d90f5;
    transition: 0.3s;
    box-shadow: 0 0 10px 0 rgba(0, 136, 255, 0.8);

    .info .info-detail .detail {
      color: #fff;
    }
  }
}
</style>
