<template>
  <div class="scores-container">
    <el-card>
      <!-- 搜索和操作栏 -->
      <div class="toolbar">
        <div class="search-box">
          <el-input
            v-model="searchForm.studentKeyword"
            placeholder="学生姓名或学号"
            style="width: 180px"
            clearable
          >
            <template #prefix>
              <el-icon><User /></el-icon>
            </template>
          </el-input>
          <el-input
            v-model="searchForm.courseKeyword"
            placeholder="课程名称"
            style="width: 150px; margin-left: 10px"
            clearable
          >
            <template #prefix>
              <el-icon><Reading /></el-icon>
            </template>
          </el-input>
          <el-select
            v-model="searchForm.semester"
            placeholder="选择学期"
            style="width: 180px; margin-left: 10px"
            clearable
          >
            <el-option label="全部学期" value="" />
            <el-option label="2024-2025第一学期" value="2024-2025第一学期" />
            <el-option label="2024-2025第二学期" value="2024-2025第二学期" />
          </el-select>
          <el-button type="primary" @click="handleSearch" style="margin-left: 10px">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><RefreshLeft /></el-icon> 重置
          </el-button>
        </div>
        <div>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon> 录入成绩
          </el-button>
        </div>
      </div>

      <!-- 成绩列表表格 -->
      <el-table
        :data="tableData"
        stripe
        style="width: 100%; margin-top: 20px"
        v-loading="loading"
      >
        <el-table-column prop="student_no" label="学号" width="120" />
        <el-table-column prop="student_name" label="姓名" width="120" />
        <el-table-column prop="course_no" label="课程编号" width="120" />
        <el-table-column prop="course_name" label="课程名称" width="150" />
        <el-table-column prop="score" label="成绩" width="100">
          <template #default="{ row }">
            <el-tag :type="getScoreType(row.score)">
              {{ row.score }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="semester" label="学期" width="160" />
        <el-table-column prop="exam_date" label="考试日期" width="120" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">
              <el-icon><Edit /></el-icon> 编辑
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">
              <el-icon><Delete /></el-icon> 删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 添加/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="学生" prop="student_id">
          <el-select
            v-model="formData.student_id"
            placeholder="请选择学生"
            filterable
            style="width: 100%"
          >
            <el-option
              v-for="student in students"
              :key="student.id"
              :label="`${student.student_no} - ${student.name}`"
              :value="student.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="课程" prop="course_id">
          <el-select
            v-model="formData.course_id"
            placeholder="请选择课程"
            filterable
            style="width: 100%"
          >
            <el-option
              v-for="course in courses"
              :key="course.id"
              :label="`${course.course_no} - ${course.course_name}`"
              :value="course.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="成绩" prop="score">
          <el-input-number
            v-model="formData.score"
            :min="0"
            :max="100"
            placeholder="请输入成绩"
          />
        </el-form-item>
        <el-form-item label="学期" prop="semester">
          <el-input v-model="formData.semester" placeholder="如：2024-2025第一学期" />
        </el-form-item>
        <el-form-item label="考试日期" prop="exam_date">
          <el-date-picker
            v-model="formData.exam_date"
            type="date"
            placeholder="选择考试日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getScores, addScore, updateScore, deleteScore } from '../api/score'
import { getStudents } from '../api/student'
import { getCourses } from '../api/course'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('录入成绩')
const formRef = ref(null)
const tableData = ref([])
const students = ref([])
const courses = ref([])

const searchForm = reactive({
  studentKeyword: '',
  courseKeyword: '',
  semester: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const formData = reactive({
  id: null,
  student_id: null,
  course_id: null,
  score: 0,
  semester: '',
  exam_date: ''
})

const formRules = {
  student_id: [
    { required: true, message: '请选择学生', trigger: 'change' }
  ],
  course_id: [
    { required: true, message: '请选择课程', trigger: 'change' }
  ],
  score: [
    { required: true, message: '请输入成绩', trigger: 'blur' },
    { type: 'number', min: 0, max: 100, message: '成绩范围0-100', trigger: 'blur' }
  ],
  semester: [
    { required: true, message: '请输入学期', trigger: 'blur' }
  ],
  exam_date: [
    { required: true, message: '请选择考试日期', trigger: 'change' }
  ]
}

// 获取成绩标签类型
const getScoreType = (score) => {
  if (score >= 90) return 'success'
  if (score >= 80) return ''
  if (score >= 60) return 'warning'
  return 'danger'
}

// 加载成绩列表
const loadScores = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      studentKeyword: searchForm.studentKeyword,
      courseKeyword: searchForm.courseKeyword,
      semester: searchForm.semester
    }
    const res = await getScores(params)
    if (res.code === 200) {
      tableData.value = res.data.list
      pagination.total = res.data.total
    }
  } catch (error) {
    console.error('加载成绩列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 加载学生和课程列表（用于下拉选择）
const loadStudentsAndCourses = async () => {
  try {
    const [studentRes, courseRes] = await Promise.all([
      getStudents({ page: 1, pageSize: 1000 }),
      getCourses({ page: 1, pageSize: 1000 })
    ])
    
    if (studentRes.code === 200) {
      students.value = studentRes.data.list
    }
    if (courseRes.code === 200) {
      courses.value = courseRes.data.list
    }
  } catch (error) {
    console.error('加载数据失败:', error)
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  loadScores()
}

// 重置
const handleReset = () => {
  searchForm.studentKeyword = ''
  searchForm.courseKeyword = ''
  searchForm.semester = ''
  pagination.page = 1
  loadScores()
}

// 添加成绩
const handleAdd = () => {
  dialogTitle.value = '录入成绩'
  resetForm()
  dialogVisible.value = true
}

// 编辑成绩
const handleEdit = (row) => {
  dialogTitle.value = '编辑成绩'
  Object.assign(formData, row)
  dialogVisible.value = true
}

// 删除成绩
const handleDelete = (row) => {
  ElMessageBox.confirm(`确定删除该成绩记录吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const res = await deleteScore(row.id)
      if (res.code === 200) {
        ElMessage.success('删除成功')
        loadScores()
      }
    } catch (error) {
      console.error('删除失败:', error)
    }
  }).catch(() => {})
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        const res = formData.id
          ? await updateScore(formData.id, formData)
          : await addScore(formData)
          
        if (res.code === 200) {
          ElMessage.success(formData.id ? '更新成功' : '添加成功')
          dialogVisible.value = false
          loadScores()
        }
      } catch (error) {
        console.error('提交失败:', error)
      } finally {
        submitLoading.value = false
      }
    }
  })
}

// 重置表单
const resetForm = () => {
  formData.id = null
  formData.student_id = null
  formData.course_id = null
  formData.score = 0
  formData.semester = ''
  formData.exam_date = ''
}

// 对话框关闭
const handleDialogClose = () => {
  formRef.value?.resetFields()
  resetForm()
}

// 分页
const handleSizeChange = () => {
  loadScores()
}

const handleCurrentChange = () => {
  loadScores()
}

onMounted(() => {
  loadScores()
  loadStudentsAndCourses()
})
</script>

<style scoped>
.scores-container {
  width: 100%;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.search-box {
  display: flex;
  align-items: center;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
