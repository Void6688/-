<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon student">
              <el-icon size="40"><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.studentCount }}</div>
              <div class="stat-label">学生总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon course">
              <el-icon size="40"><Reading /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.courseCount }}</div>
              <div class="stat-label">课程总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon score">
              <el-icon size="40"><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.scoreCount }}</div>
              <div class="stat-label">成绩记录</div>
            </div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon avg">
              <el-icon size="40"><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stats.averageScore }}</div>
              <div class="stat-label">平均分</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>成绩分布图</span>
          </template>
          <div ref="scoreChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
      
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>课程平均分对比</span>
          </template>
          <div ref="courseChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import * as echarts from 'echarts'

const stats = reactive({
  studentCount: 0,
  courseCount: 0,
  scoreCount: 0,
  averageScore: 0
})

const scoreChartRef = ref(null)
const courseChartRef = ref(null)

// 初始化图表
const initCharts = () => {
  // 成绩分布图
  if (scoreChartRef.value) {
    const scoreChart = echarts.init(scoreChartRef.value)
    scoreChart.setOption({
      tooltip: {
        trigger: 'axis'
      },
      xAxis: {
        type: 'category',
        data: ['0-59', '60-69', '70-79', '80-89', '90-100']
      },
      yAxis: {
        type: 'value',
        name: '人数'
      },
      series: [{
        data: [12, 25, 38, 45, 30],
        type: 'bar',
        itemStyle: {
          color: '#409eff'
        }
      }]
    })
  }

  // 课程平均分对比图
  if (courseChartRef.value) {
    const courseChart = echarts.init(courseChartRef.value)
    courseChart.setOption({
      tooltip: {
        trigger: 'axis'
      },
      xAxis: {
        type: 'category',
        data: ['数学', '语文', '英语', '物理', '化学']
      },
      yAxis: {
        type: 'value',
        name: '平均分',
        max: 100
      },
      series: [{
        data: [85, 78, 82, 76, 88],
        type: 'line',
        smooth: true,
        itemStyle: {
          color: '#67c23a'
        }
      }]
    })
  }
}

// 加载统计数据
const loadStats = async () => {
  // 这里暂时使用模拟数据，实际应该调用API
  stats.studentCount = 150
  stats.courseCount = 12
  stats.scoreCount = 450
  stats.averageScore = 82.5
}

onMounted(() => {
  loadStats()
  initCharts()
  
  // 响应式图表
  window.addEventListener('resize', () => {
    if (scoreChartRef.value) {
      echarts.getInstanceByDom(scoreChartRef.value)?.resize()
    }
    if (courseChartRef.value) {
      echarts.getInstanceByDom(courseChartRef.value)?.resize()
    }
  })
})
</script>

<style scoped>
.dashboard {
  width: 100%;
}

.stat-card {
  cursor: pointer;
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.stat-icon.student {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.course {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.score {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-icon.avg {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 5px;
}
</style>
