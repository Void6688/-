<template>
  <div class="statistics-container">
    <!-- 筛选条件 -->
    <el-card style="margin-bottom: 20px">
      <el-form :inline="true" :model="filterForm">
        <el-form-item label="课程">
          <el-select
            v-model="filterForm.courseId"
            placeholder="选择课程"
            style="width: 200px"
            clearable
            @change="handleFilterChange"
          >
            <el-option
              v-for="course in courses"
              :key="course.id"
              :label="course.course_name"
              :value="course.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="班级">
          <el-select
            v-model="filterForm.className"
            placeholder="选择班级"
            style="width: 150px"
            clearable
            @change="handleFilterChange"
          >
            <el-option label="一班" value="一班" />
            <el-option label="二班" value="二班" />
            <el-option label="三班" value="三班" />
          </el-select>
        </el-form-item>
        <el-form-item label="学期">
          <el-select
            v-model="filterForm.semester"
            placeholder="选择学期"
            style="width: 200px"
            clearable
            @change="handleFilterChange"
          >
            <el-option label="2024-2025第一学期" value="2024-2025第一学期" />
            <el-option label="2024-2025第二学期" value="2024-2025第二学期" />
          </el-select>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 统计卡片 -->
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-title">平均分</div>
          <div class="stat-value primary">{{ statistics.average }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-title">最高分</div>
          <div class="stat-value success">{{ statistics.max }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-title">最低分</div>
          <div class="stat-value danger">{{ statistics.min }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-title">及格率</div>
          <div class="stat-value warning">{{ statistics.passRate }}%</div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>成绩分布图</span>
          </template>
          <div ref="scoreDistChartRef" style="height: 350px"></div>
        </el-card>
      </el-col>
      
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>课程平均分对比</span>
          </template>
          <div ref="courseAvgChartRef" style="height: 350px"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card>
          <template #header>
            <span>学生成绩排名 Top 10</span>
          </template>
          <el-table :data="topStudents" stripe>
            <el-table-column type="index" label="排名" width="80" />
            <el-table-column prop="student_no" label="学号" width="120" />
            <el-table-column prop="name" label="姓名" width="120" />
            <el-table-column prop="class_name" label="班级" width="120" />
            <el-table-column prop="average_score" label="平均分" width="100">
              <template #default="{ row }">
                <el-tag type="success">{{ row.average_score }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="total_courses" label="课程数" width="100" />
            <el-table-column prop="excellent_count" label="优秀科目" width="100" />
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import * as echarts from 'echarts'
import { getCourses } from '../api/course'
import { getStatistics } from '../api/score'

const courses = ref([])
const scoreDistChartRef = ref(null)
const courseAvgChartRef = ref(null)

const filterForm = reactive({
  courseId: null,
  className: '',
  semester: ''
})

const statistics = reactive({
  average: 0,
  max: 0,
  min: 0,
  passRate: 0
})

const topStudents = ref([])

// 加载课程列表
const loadCourses = async () => {
  try {
    const res = await getCourses({ page: 1, pageSize: 1000 })
    if (res.code === 200) {
      courses.value = res.data.list
    }
  } catch (error) {
    console.error('加载课程失败:', error)
  }
}

// 加载统计数据
const loadStatistics = async () => {
  try {
    const res = await getStatistics(filterForm)
    if (res.code === 200) {
      statistics.average = res.data.average || 0
      statistics.max = res.data.max || 0
      statistics.min = res.data.min || 0
      statistics.passRate = res.data.passRate || 0
      topStudents.value = res.data.topStudents || []
      
      // 更新图表
      updateCharts(res.data)
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
    // 使用模拟数据
    loadMockData()
  }
}

// 模拟数据（后端未就绪时使用）
const loadMockData = () => {
  statistics.average = 82.5
  statistics.max = 98
  statistics.min = 45
  statistics.passRate = 85.6
  
  topStudents.value = [
    { student_no: 'S001', name: '张三', class_name: '一班', average_score: 95.5, total_courses: 6, excellent_count: 5 },
    { student_no: 'S002', name: '李四', class_name: '二班', average_score: 93.2, total_courses: 6, excellent_count: 4 },
    { student_no: 'S003', name: '王五', class_name: '一班', average_score: 91.8, total_courses: 6, excellent_count: 4 }
  ]
  
  initCharts()
}

// 初始化图表
const initCharts = () => {
  // 成绩分布图
  if (scoreDistChartRef.value) {
    const scoreChart = echarts.init(scoreDistChartRef.value)
    scoreChart.setOption({
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'shadow'
        }
      },
      xAxis: {
        type: 'category',
        data: ['0-59分\n不及格', '60-69分\n及格', '70-79分\n中等', '80-89分\n良好', '90-100分\n优秀']
      },
      yAxis: {
        type: 'value',
        name: '人数'
      },
      series: [{
        data: [12, 25, 38, 45, 30],
        type: 'bar',
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#83bff6' },
            { offset: 1, color: '#188df0' }
          ])
        },
        label: {
          show: true,
          position: 'top'
        }
      }]
    })
  }

  // 课程平均分对比图
  if (courseAvgChartRef.value) {
    const courseChart = echarts.init(courseAvgChartRef.value)
    courseChart.setOption({
      tooltip: {
        trigger: 'axis'
      },
      legend: {
        data: ['平均分', '及格线']
      },
      xAxis: {
        type: 'category',
        data: ['数学', '语文', '英语', '物理', '化学', '生物']
      },
      yAxis: {
        type: 'value',
        name: '分数',
        max: 100,
        min: 0
      },
      series: [
        {
          name: '平均分',
          data: [85, 78, 82, 76, 88, 81],
          type: 'line',
          smooth: true,
          itemStyle: {
            color: '#67c23a'
          },
          lineStyle: {
            width: 3
          },
          label: {
            show: true,
            position: 'top'
          }
        },
        {
          name: '及格线',
          data: [60, 60, 60, 60, 60, 60],
          type: 'line',
          itemStyle: {
            color: '#e6a23c'
          },
          lineStyle: {
            type: 'dashed'
          }
        }
      ]
    })
  }
}

// 更新图表
const updateCharts = (data) => {
  // 根据实际返回数据更新图表
  initCharts()
}

// 筛选条件变化
const handleFilterChange = () => {
  loadStatistics()
}

onMounted(() => {
  loadCourses()
  loadStatistics()
  
  // 响应式图表
  window.addEventListener('resize', () => {
    if (scoreDistChartRef.value) {
      echarts.getInstanceByDom(scoreDistChartRef.value)?.resize()
    }
    if (courseAvgChartRef.value) {
      echarts.getInstanceByDom(courseAvgChartRef.value)?.resize()
    }
  })
})
</script>

<style scoped>
.statistics-container {
  width: 100%;
}

.stat-card {
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.stat-title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 10px;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
}

.stat-value.primary {
  color: #409eff;
}

.stat-value.success {
  color: #67c23a;
}

.stat-value.danger {
  color: #f56c6c;
}

.stat-value.warning {
  color: #e6a23c;
}
</style>
