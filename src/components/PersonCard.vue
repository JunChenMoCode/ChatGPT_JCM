<template>
  <div class="person-card" :class="{ activeCard: personInfo.id === pcCurrent }">
    <div class="info">
      <HeadPortrait :imgUrl="personInfo.headImg" v-show="personInfo.showHeadImg" />
      <div class="info-detail">
        <div class="name" :title="displayTitle">{{ displayTitle }}</div>
        <div class="detail" :title="personInfo.lastMsg">{{ displayDetail }}</div>
      </div>
    </div>
  </div>
</template>

<script>
import HeadPortrait from './HeadPortrait.vue'

export default {
  name: 'PersonCard',
  components: {
    HeadPortrait,
  },
  props: {
    personInfo: {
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
     * 计算模型或微调任务展示名称，兼容训练中与已取消状态
     * @returns {string}
     */
    displayTitle() {
      const name = this.personInfo && this.personInfo.name
      if (name) {
        return name.slice(0, 20)
      }
      const status = this.personInfo && this.personInfo.fineTunesStatus
      const isActiveStatus = status === 'pending' || status === 'running' || status === 'queued' || status === 'validating_files'
      return isActiveStatus ? this.$t('person_card.train') : this.$t('person_card.cancel')
    },

    /**
     * 安全截取模型简介文本
     * @returns {string}
     */
    displayDetail() {
      const lastMsg = (this.personInfo && this.personInfo.lastMsg) || ''
      return lastMsg.slice(0, 22)
    },
  },
}
</script>

<style lang="scss" scoped>
.person-card {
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
    align-items: center;

    .info-detail {
      margin-left: 16px;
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
