<template>
  <div class="menu-container">
    <!-- 顶部导航栏 -->
    <el-header class="header">
      <div class="restaurant-info">
        <el-image 
          src="https://picsum.photos/id/292/80/80" 
          class="restaurant-logo" 
          alt="餐厅logo"
          fit="cover"
        ></el-image>
        <div class="restaurant-details">
          <h1 class="restaurant-name">悦味轩</h1>
          <div class="restaurant-rating">
            <el-rate v-model="rating" disabled :max="5" :allow-half="true"></el-rate>
            <span class="rating-value">4.8</span>
            <span class="month-sales">月售2000+</span>
          </div>
          <div class="restaurant-tags">
            <el-tag type="success">免配送费</el-tag>
            <el-tag type="info">满50减10</el-tag>
            <el-tag type="primary">新店特惠</el-tag>
          </div>
        </div>
      </div>
      <!-- 购物车按钮 -->
      <el-button 
        icon="el-icon-shopping-cart-2" 
        class="cart-button"
        @click="toggleOrderDialog"
      >
        <span v-if="totalItems > 0" class="cart-badge">{{ totalItems }}</span>
      </el-button>
    </el-header>

    <div class="main-content">
      <!-- 左侧分类导航 -->
      <el-aside class="category-sidebar">
        <el-scrollbar>
          <div 
            v-for="category in categories" 
            :key="category.id"
            class="category-item"
            :class="{ 'active': activeCategoryId === category.id }"
            @click="activeCategoryId = category.id"
          >
            {{ category.name }}
          </div>
        </el-scrollbar>
      </el-aside>

      <!-- 中间菜品列表 -->
      <el-main class="dish-list-container">
        <el-scrollbar>
          <div v-for="category in categories" :key="category.id">
            <h2 class="category-title" v-if="activeCategoryId === category.id">
              {{ category.name }}
            </h2>
            <div class="dish-grid" v-if="activeCategoryId === category.id">
              <el-card 
                v-for="dish in getDishesByCategory(category.id)" 
                :key="dish.id"
                class="dish-card"
                @click="showDishDetail(dish)"
              >
                <div slot="header" class="dish-header">
                  <h3 class="dish-name">{{ dish.name }}</h3>
                  <span class="dish-price">¥{{ dish.price.toFixed(2) }}</span>
                </div>
                <div class="dish-body">
                  <el-image 
                    :src="dish.image" 
                    class="dish-image" 
                    alt="菜品图片"
                    fit="cover"
                  ></el-image>
                  <div class="dish-desc">
                    <p class="dish-description">{{ dish.description }}</p>
                    <div class="dish-tags">
                      <el-tag 
                        v-for="tag in dish.tags" 
                        :key="tag"
                        size="small"
                        type="info"
                      >
                        {{ tag }}
                      </el-tag>
                    </div>
                  </div>
                </div>
                <div class="dish-footer">
                  <span class="dish-sales">月售{{ dish.monthSales }}份</span>
                  <el-button 
                    size="small" 
                    type="primary"
                    class="add-to-order-btn"
                    @click.stop="addToOrder(dish)"
                  >
                    点 菜
                  </el-button>
                </div>
              </el-card>
            </div>
          </div>
        </el-scrollbar>
      </el-main>

      <!-- 右侧菜品详情 -->
      <el-aside class="dish-detail-sidebar" v-if="selectedDish">
        <div class="detail-header">
          <el-button 
            icon="el-icon-back" 
            class="back-button"
            @click="selectedDish = null"
          ></el-button>
          <h2 class="detail-title">{{ selectedDish.name }}</h2>
        </div>
        
        <el-image 
          :src="selectedDish.image" 
          class="detail-image" 
          alt="菜品图片"
          fit="cover"
        ></el-image>
        
        <div class="detail-price">¥{{ selectedDish.price.toFixed(2) }}</div>
        
        <div class="detail-section">
          <h3 class="section-title">菜品介绍</h3>
          <p class="section-content">{{ selectedDish.description }}</p>
        </div>
        
        <div class="detail-section">
          <h3 class="section-title">原材料</h3>
          <ul class="ingredients-list">
            <li v-for="(ingredient, index) in selectedDish.ingredients" :key="index">
              {{ ingredient }}
            </li>
          </ul>
        </div>
        
        <div class="detail-section">
          <h3 class="section-title">制作流程</h3>
          <ol class="process-list">
            <li v-for="(step, index) in selectedDish.process" :key="index">
              <span class="step-number">{{ index + 1 }}</span>
              <span class="step-desc">{{ step }}</span>
            </li>
          </ol>
        </div>
        
        <el-button 
          class="add-to-order-button"
          type="primary"
          size="large"
          @click="addToOrder(selectedDish)"
        >
          加入今日菜单
        </el-button>
      </el-aside>
    </div>

    <!-- 已点菜单弹窗 -->
    <el-dialog 
      title="今日菜单" 
      v-model="showOrder"
      :width="'400px'"
      :before-close="handleCloseOrder"
    >
      <div v-if="orderItems.length === 0" class="empty-order">
        <el-empty description="您还没有点任何菜品"></el-empty>
      </div>
      
      <div v-else class="order-items">
        <div 
          v-for="item in orderItems" 
          :key="item.dish.id"
          class="order-item"
        >
          <div class="order-item-info">
            <span class="order-item-name">{{ item.dish.name }}</span>
            <span class="order-item-price">¥{{ item.dish.price.toFixed(2) }}</span>
          </div>
          <div class="order-item-quantity">
            <el-button 
              icon="el-icon-minus" 
              size="mini"
              @click="updateQuantity(item, -1)"
              :disabled="item.quantity <= 1"
            ></el-button>
            <span class="quantity">{{ item.quantity }}</span>
            <el-button 
              icon="el-icon-plus"
              size="mini"
              @click="updateQuantity(item, 1)"
            ></el-button>
          </div>
        </div>
      </div>
      
      <div slot="footer" class="order-footer">
        <div class="order-summary">
          <span class="total-text">合计：</span>
          <span class="total-price">¥{{ totalPrice.toFixed(2) }}</span>
        </div>
        <el-button 
          type="primary" 
          @click="exportOrderAsMarkdown"
          :disabled="orderItems.length === 0"
        >
          确认订单并导出
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { ElMessage } from 'element-plus';

// 菜品分类数据
const categories = ref([
  { id: 1, name: '招牌菜' },
  { id: 2, name: '热菜' },
  { id: 3, name: '凉菜' },
  { id: 4, name: '汤羹' },
  { id: 5, name: '主食' },
  { id: 6, name: '饮品' }
]);

// 菜品数据
const dishes = ref([
  {
    id: 1,
    name: '宫保鸡丁',
    categoryId: 1,
    price: 38.00,
    image: 'https://picsum.photos/id/292/300/200',
    description: '经典川菜，鸡肉鲜嫩，花生酥脆，微辣可口',
    monthSales: 328,
    tags: ['招牌', '辣'],
    ingredients: ['鸡肉', '花生米', '干辣椒', '黄瓜', '葱姜蒜', '料酒', '生抽'],
    process: [
      '鸡肉切成小丁，用料酒、生抽腌制15分钟',
      '花生米提前用油炸脆',
      '锅中倒油，爆香葱姜蒜和干辣椒',
      '放入鸡丁快速翻炒至变色',
      '加入黄瓜丁和花生米，翻炒均匀',
      '加入调好的料汁，收汁即可'
    ]
  },
  {
    id: 2,
    name: '鱼香肉丝',
    categoryId: 2,
    price: 32.00,
    image: 'https://picsum.photos/id/488/300/200',
    description: '酸甜可口，口感丰富，下饭神器',
    monthSales: 256,
    tags: ['畅销', '酸甜'],
    ingredients: ['猪肉', '木耳', '胡萝卜', '青椒', '葱姜蒜', '醋', '糖'],
    process: [
      '猪肉、木耳、胡萝卜、青椒切成丝',
      '调制鱼香汁：醋、糖、生抽、淀粉、水混合',
      '锅中倒油，炒香葱姜蒜',
      '放入肉丝翻炒至变色',
      '加入其他食材继续翻炒',
      '倒入调好的鱼香汁，翻炒至汤汁浓稠'
    ]
  },
  {
    id: 3,
    name: '拍黄瓜',
    categoryId: 3,
    price: 16.00,
    image: 'https://picsum.photos/id/139/300/200',
    description: '清爽解腻，简单美味的家常凉菜',
    monthSales: 189,
    tags: ['凉菜', '清爽'],
    ingredients: ['黄瓜', '大蒜', '香菜', '生抽', '醋', '香油', '盐'],
    process: [
      '黄瓜洗净，用刀拍裂后切成段',
      '大蒜切末，香菜切段',
      '将黄瓜、蒜末、香菜放入碗中',
      '加入生抽、醋、香油、盐调味',
      '拌匀后腌制5分钟即可食用'
    ]
  },
  {
    id: 4,
    name: '西红柿鸡蛋汤',
    categoryId: 4,
    price: 18.00,
    image: 'https://picsum.photos/id/225/300/200',
    description: '家常汤品，酸甜可口，营养丰富',
    monthSales: 156,
    tags: ['汤羹', '清淡'],
    ingredients: ['西红柿', '鸡蛋', '葱花', '盐', '香油'],
    process: [
      '西红柿切块，鸡蛋打散',
      '锅中加水烧开，放入西红柿',
      '煮至西红柿软烂，倒入打散的鸡蛋',
      '加盐调味，撒上葱花',
      '滴几滴香油即可'
    ]
  },
  {
    id: 5,
    name: '扬州炒饭',
    categoryId: 5,
    price: 22.00,
    image: 'https://picsum.photos/id/431/300/200',
    description: '经典主食，米饭粒粒分明，配料丰富',
    monthSales: 210,
    tags: ['主食', '饱腹'],
    ingredients: ['米饭', '鸡蛋', '火腿', '胡萝卜', '青豆', '玉米粒', '盐'],
    process: [
      '米饭提前蒸熟并放凉',
      '鸡蛋打散，火腿、胡萝卜切丁',
      '锅中倒油，先炒鸡蛋，盛出备用',
      '再倒少许油，炒香配料',
      '加入米饭翻炒均匀',
      '放入炒好的鸡蛋，加盐调味即可'
    ]
  },
  {
    id: 6,
    name: '鲜榨橙汁',
    categoryId: 6,
    price: 15.00,
    image: 'https://picsum.photos/id/1080/300/200',
    description: '新鲜橙子榨制，无添加，酸甜可口',
    monthSales: 178,
    tags: ['饮品', '鲜榨'],
    ingredients: ['新鲜橙子', '少量冰糖'],
    process: [
      '橙子洗净，去皮',
      '切成小块放入榨汁机',
      '加入少量冰糖',
      '启动榨汁机榨制成汁',
      '过滤后即可饮用'
    ]
  }
]);

// 状态管理
const activeCategoryId = ref(1);
const selectedDish = ref(null);
const orderItems = ref([]);
const showOrder = ref(false);
const rating = ref(4.8);

// 切换订单弹窗显示状态
const toggleOrderDialog = () => {
  showOrder.value = !showOrder.value;
};

// 根据分类获取菜品
const getDishesByCategory = (categoryId) => {
  return dishes.value.filter(dish => dish.categoryId === categoryId);
};

// 显示菜品详情
const showDishDetail = (dish) => {
  selectedDish.value = dish;
};

// 添加到订单
const addToOrder = (dish) => {
  const existingItem = orderItems.value.find(item => item.dish.id === dish.id);
  
  if (existingItem) {
    existingItem.quantity++;
  } else {
    orderItems.value.push({
      dish,
      quantity: 1
    });
  }
  
  ElMessage.success(`${dish.name} 已添加到菜单`);
};

// 更新数量
const updateQuantity = (item, change) => {
  item.quantity += change;
  
  if (item.quantity <= 0) {
    const index = orderItems.value.findIndex(i => i.dish.id === item.dish.id);
    orderItems.value.splice(index, 1);
  }
};

// 关闭订单弹窗
const handleCloseOrder = () => {
  showOrder.value = false;
};

// 计算订单总数量
const totalItems = computed(() => {
  return orderItems.value.reduce((total, item) => total + item.quantity, 0);
});

// 计算订单总金额
const totalPrice = computed(() => {
  return orderItems.value.reduce((total, item) => total + (item.dish.price * item.quantity), 0);
});

// 生成并导出Markdown文件
const exportOrderAsMarkdown = () => {
  if (orderItems.value.length === 0) {
    ElMessage.warning('请先添加菜品到订单');
    return;
  }
  
  // 生成当前日期时间作为订单编号
  const now = new Date();
  const orderNumber = now.toISOString().replace(/[:.]/g, '-');
  
  // 构建Markdown内容
  let markdownContent = `# 悦味轩 - 订单详情\n`;
  markdownContent += `## 订单信息\n`;
  markdownContent += `- 订单编号: ${orderNumber}\n`;
  markdownContent += `- 下单时间: ${now.toLocaleString()}\n`;
  markdownContent += `- 总金额: ¥${totalPrice.value.toFixed(2)}\n`;
  markdownContent += `- 总数量: ${totalItems.value} 份\n\n`;
  
  markdownContent += `## 菜品详情\n`;
  
  // 添加每个菜品的信息
  orderItems.value.forEach((item, index) => {
    const dish = item.dish;
    markdownContent += `### ${index + 1}. ${dish.name} (${item.quantity}份) - ¥${(dish.price * item.quantity).toFixed(2)}\n`;
    markdownContent += `- 描述: ${dish.description}\n`;
    
    // 原材料
    markdownContent += `- 原材料:\n`;
    dish.ingredients.forEach(ingredient => {
      markdownContent += `  - ${ingredient}\n`;
    });
    
    // 制作流程
    markdownContent += `- 制作流程:\n`;
    dish.process.forEach((step, i) => {
      markdownContent += `  - 步骤 ${i + 1}: ${step}\n`;
    });
    
    markdownContent += `\n`;
  });
  
  // 生成汇总的原材料清单（方便采购）
  markdownContent += `## 汇总原材料清单\n`;
  const allIngredients = {};
  
  orderItems.value.forEach(item => {
    item.dish.ingredients.forEach(ingredient => {
      if (allIngredients[ingredient]) {
        allIngredients[ingredient] += item.quantity;
      } else {
        allIngredients[ingredient] = item.quantity;
      }
    });
  });
  
  Object.entries(allIngredients).forEach(([ingredient, quantity]) => {
    markdownContent += `- ${ingredient}: ${quantity}份${quantity > 1 ? '（按份数计算）' : ''}\n`;
  });
  
  // 创建并下载文件
  const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `悦味轩订单_${orderNumber}.md`;
  document.body.appendChild(a);
  a.click();
  
  // 清理
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 0);
  
  // 提示并关闭订单弹窗
  ElMessage.success('订单已导出为Markdown文件');
  showOrder.value = false;
  
  // 可以选择是否清空订单
  // orderItems.value = [];
};

// 引入Element Plus组件
import { ElHeader, ElAside, ElMain, ElScrollbar, ElCard, ElImage, ElRate, ElTag, ElButton, ElDialog, ElEmpty } from 'element-plus';
</script>

<style scoped>
/* 样式保持不变 */
.menu-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  height: 100px;
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 10;
}

.restaurant-info {
  display: flex;
  align-items: center;
}

.restaurant-logo {
  width: 70px;
  height: 70px;
  border-radius: 8px;
  margin-right: 15px;
}

.restaurant-name {
  font-size: 18px;
  margin: 0 0 5px 0;
  font-weight: bold;
}

.restaurant-rating {
  display: flex;
  align-items: center;
  margin-bottom: 5px;
}

.rating-value {
  margin: 0 10px;
  color: #ff9900;
  font-weight: bold;
}

.month-sales {
  color: #666;
  font-size: 12px;
}

.restaurant-tags {
  display: flex;
  gap: 5px;
}

.cart-button {
  position: relative;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: #ff4d4f;
  color: white;
  font-size: 20px;
  cursor: pointer;
}

.cart-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  background-color: #fff;
  color: #ff4d4f;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

.main-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.category-sidebar {
  width: 180px;
  background-color: #f5f5f5;
  border-right: 1px solid #e8e8e8;
}

.category-item {
  padding: 15px 20px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.category-item.active {
  background-color: #fff;
  color: #ff4d4f;
  font-weight: bold;
  border-left: 3px solid #ff4d4f;
}

.category-item:hover:not(.active) {
  background-color: #e8e8e8;
}

.dish-list-container {
  flex: 1;
  padding: 20px;
  overflow: hidden;
  background-color: #fafafa;
}

.category-title {
  font-size: 18px;
  margin-bottom: 20px;
  color: #333;
  padding-bottom: 10px;
  border-bottom: 2px solid #ff4d4f;
}

.dish-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.dish-card {
  height: 100%;
  transition: transform 0.3s, box-shadow 0.3s;
  cursor: pointer;
}

.dish-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
}

.dish-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dish-name {
  font-size: 16px;
  margin: 0;
  font-weight: bold;
}

.dish-price {
  color: #ff4d4f;
  font-weight: bold;
}

.dish-body {
  display: flex;
  margin-top: 10px;
  gap: 10px;
}

.dish-image {
  width: 100px;
  height: 100px;
  border-radius: 4px;
}

.dish-desc {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.dish-description {
  font-size: 12px;
  color: #666;
  margin: 0 0 10px 0;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.dish-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: auto;
}

.dish-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
  font-size: 12px;
  color: #999;
}

.add-to-order-btn {
  background-color: #fff1f0;
  color: #ff4d4f;
  border-color: #ffccc7;
}

.add-to-order-btn:hover {
  background-color: #fff1f0;
  color: #ff4d4f;
  border-color: #ff4d4f;
}

.dish-detail-sidebar {
  width: 400px;
  background-color: #fff;
  border-left: 1px solid #e8e8e8;
  padding: 20px;
  overflow-y: auto;
}

.detail-header {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
}

.back-button {
  margin-right: 10px;
  background: transparent;
  border: none;
  color: #666;
}

.detail-title {
  font-size: 20px;
  margin: 0;
}

.detail-image {
  width: 100%;
  height: 200px;
  border-radius: 8px;
  margin-bottom: 15px;
}

.detail-price {
  font-size: 22px;
  color: #ff4d4f;
  font-weight: bold;
  margin-bottom: 20px;
}

.detail-section {
  margin-bottom: 25px;
}

.section-title {
  font-size: 16px;
  margin-bottom: 10px;
  color: #333;
  padding-bottom: 5px;
  border-bottom: 1px solid #e8e8e8;
}

.section-content {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
}

.ingredients-list {
  list-style: none;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.ingredients-list li {
  background-color: #f5f5f5;
  padding: 5px 10px;
  border-radius: 4px;
  font-size: 14px;
}

.process-list {
  padding-left: 20px;
}

.process-list li {
  margin-bottom: 15px;
  font-size: 14px;
  line-height: 1.6;
}

.step-number {
  display: inline-block;
  width: 20px;
  height: 20px;
  background-color: #ff4d4f;
  color: white;
  border-radius: 50%;
  text-align: center;
  line-height: 20px;
  margin-right: 10px;
  font-size: 12px;
}

.add-to-order-button {
  width: 100%;
  background-color: #ff4d4f;
  border-color: #ff4d4f;
  padding: 12px 0;
  font-size: 16px;
  position: sticky;
  bottom: 20px;
}

.add-to-order-button:hover {
  background-color: #f5222d;
  border-color: #f5222d;
}

.order-items {
  max-height: 400px;
  overflow-y: auto;
}

.order-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #e8e8e8;
}

.order-item-info {
  flex: 1;
}

.order-item-name {
  font-size: 14px;
}

.order-item-price {
  color: #ff4d4f;
  margin-left: 10px;
}

.order-item-quantity {
  display: flex;
  align-items: center;
  gap: 10px;
}

.quantity {
  width: 20px;
  text-align: center;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 15px;
  border-top: 1px solid #e8e8e8;
}

.total-text {
  font-size: 16px;
  color: #666;
}

.total-price {
  font-size: 20px;
  color: #ff4d4f;
  font-weight: bold;
  margin-left: 10px;
}

.empty-order {
  padding: 30px 0;
}
</style>
    