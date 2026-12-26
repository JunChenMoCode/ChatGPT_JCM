<template>
  <div class="nav">
    <div class="nav-menu-wrapper">
      <ul class="menu-list">
        <li
          v-for="(item, index) in menuList"
          :key="item.routeName"
          :class="{ activeNav: index === current }"
          @click="changeMenu(index)"
        >
          <div class="block"></div>
          <span class="iconfont" :class="item.icon"></span>
        </li>
      </ul>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SideNav',
  data() {
    return {
      menuList: [
        { icon: 'icon-xinxi', routeName: 'ChatHome' },
        { icon: 'icon-shezhi', routeName: 'Setting' },
      ],
    }
  },
  computed: {
    /**
     * 根据当前路由名自动计算激活菜单索引，保证页面刷新与后退时高亮一致
     * @returns {number}
     */
    current() {
      const routeName = this.$route && this.$route.name
      const idx = this.menuList.findIndex(item => item.routeName === routeName)
      return idx === -1 ? 0 : idx
    },
  },
  methods: {
    /**
     * 切换导航菜单对应的页面路由
     * @param {number} index 目标菜单索引
     */
    changeMenu(index) {
      const target = this.menuList[index] || this.menuList[0]
      if (this.$route && this.$route.name === target.routeName) {
        return
      }
      this.$router.push({ name: target.routeName }).catch(() => {})
    },
  },
}
</script>

<style lang="scss" scoped>
.nav {
  width: 100%;
  height: 90vh;
  position: relative;
  border-radius: 20px 0 0 20px;

  .nav-menu-wrapper {
    position: absolute;
    top: 40%;
    transform: translate(0, -50%);

    .menu-list {
      margin-left: 10px;

      li {
        margin: 40px 0 0 30px;
        list-style: none;
        cursor: pointer;
        position: relative;

        .block {
          background-color: rgb(29, 144, 245);
          position: absolute;
          left: -40px;
          width: 6px;
          height: 25px;
          transition: 0.5s;
          border-top-right-radius: 4px;
          border-bottom-right-radius: 4px;
          opacity: 0;
        }

        &:hover {
          span {
            color: rgb(29, 144, 245);
          }

          .block {
            opacity: 1;
          }
        }
      }
    }
  }
}

.activeNav {
  span {
    color: rgb(29, 144, 245);
  }

  .block {
    opacity: 1 !important;
  }
}
</style>
