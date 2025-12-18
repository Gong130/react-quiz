const { useState, useMemo } = React

const now = () => new Date().toISOString()

const mockUsers = [
  { id: 1001, username: 'alice', role: 'ADMIN', createdAt: now() },
  { id: 1002, username: 'bob', role: 'USER', createdAt: now() },
  { id: 1003, username: 'carol', role: 'USER', createdAt: now() },
  { id: 1004, username: 'dave', role: 'ADMIN', createdAt: now() },
  { id: 1005, username: 'eric', role: 'USER', createdAt: now() },
]

const mockQuestions = [
  { id: 1, text: '什么东西越洗越脏？', options: ['水', '衣服', '海水'], correctIndex: 0 },
  { id: 2, text: '什么门永远关不上？', options: ['城门', '校门', '球门'], correctIndex: 2 },
  { id: 3, text: '什么东西打破了才能用？', options: ['鸡蛋', '玻璃', '盒子'], correctIndex: 0 },
  { id: 4, text: '什么东西有头无脚？', options: ['钉子', '蛇', '桌子'], correctIndex: 0 },
  { id: 5, text: '什么东西越热越爱出来？', options: ['汗', '蒸汽', '泪水'], correctIndex: 0 },
]

const formatDate = (iso) => {
  const d = new Date(iso)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function Modal({ open, title, onClose, onOk, okText = '确定', children }) {
  if (!open) return null
  return (
    <div className="modal-mask" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        <div>{children}</div>
        <div className="footer">
          <button className="secondary" onClick={onClose}>取消</button>
          <button onClick={onOk}>{okText}</button>
        </div>
      </div>
    </div>
  )
}

function UsersPanel() {
  const [users, setUsers] = useState(mockUsers)
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(0)
  const pageSize = 4

  const [showAdd, setShowAdd] = useState(false)
  const [addForm, setAddForm] = useState({ username: '', role: 'USER' })

  const filtered = useMemo(() => {
    const kw = keyword.trim().toLowerCase()
    return users.filter((u) => u.username.toLowerCase().includes(kw))
  }, [users, keyword])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const pageData = filtered.slice(page * pageSize, page * pageSize + pageSize)

  const addUser = () => {
    if (!addForm.username.trim()) return
    setUsers([
      { id: Date.now(), username: addForm.username.trim(), role: addForm.role, createdAt: now() },
      ...users,
    ])
    setAddForm({ username: '', role: 'USER' })
    setShowAdd(false)
    setPage(0)
  }

  const deleteUser = (id) => {
    setUsers(users.filter((u) => u.id !== id))
  }

  const resetPwd = () => {
    alert('已模拟重置密码')
  }

  // 编辑
  const [editUser, setEditUser] = useState(null)
  const saveUser = () => {
    if (!editUser || !editUser.username.trim()) return
    setUsers(users.map((u) => (u.id === editUser.id ? { ...u, username: editUser.username.trim(), role: editUser.role } : u)))
    setEditUser(null)
  }

  return (
    <div className="card">
      <div className="section-header">
        <div className="inline">
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="关键词搜索"
          />
          <button className="secondary" onClick={() => { setKeyword(''); setPage(0) }}>清空</button>
        </div>
        <button onClick={() => setShowAdd(true)}>添加用户</button>
      </div>

      {pageData.length === 0 ? (
        <div className="empty">暂无数据</div>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>用户名</th>
              <th>角色</th>
              <th>创建时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {pageData.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.username}</td>
                <td>{u.role}</td>
                <td>{formatDate(u.createdAt)}</td>
                <td className="actions">
                  <button className="secondary" onClick={() => setEditUser({ ...u, password: '' })}>修改</button>
                  <button className="secondary" onClick={resetPwd}>重置密码</button>
                  <button className="danger" onClick={() => deleteUser(u.id)}>删除</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="pager">
        <button disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>上一页</button>
        <span>{page + 1}/{totalPages}</span>
        <button disabled={page + 1 >= totalPages} onClick={() => setPage((p) => p + 1)}>下一页</button>
      </div>

      <Modal
        open={showAdd}
        title="添加用户"
        onClose={() => setShowAdd(false)}
        onOk={addUser}
      >
        <div className="grid">
          <input
            value={addForm.username}
            onChange={(e) => setAddForm({ ...addForm, username: e.target.value })}
            placeholder="用户名"
          />
          <select
            value={addForm.role}
            onChange={(e) => setAddForm({ ...addForm, role: e.target.value })}
          >
            <option value="USER">普通用户</option>
            <option value="ADMIN">管理员</option>
          </select>
        </div>
      </Modal>

      <Modal
        open={!!editUser}
        title="修改用户"
        onClose={() => setEditUser(null)}
        onOk={saveUser}
      >
        {editUser && (
          <div className="grid">
            <input
              value={editUser.username}
              onChange={(e) => setEditUser({ ...editUser, username: e.target.value })}
              placeholder="用户名"
            />
            <select
              value={editUser.role}
              onChange={(e) => setEditUser({ ...editUser, role: e.target.value })}
            >
              <option value="USER">普通用户</option>
              <option value="ADMIN">管理员</option>
            </select>
            <input
              type="password"
              value={editUser.password || ''}
              onChange={(e) => setEditUser({ ...editUser, password: e.target.value })}
              placeholder="密码（仅前端演示，不会保存）"
            />
          </div>
        )}
      </Modal>
    </div>
  )
}

function QuestionsPanel() {
  const [questions, setQuestions] = useState(mockQuestions)
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(0)
  const pageSize = 3

  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ text: '', optionsText: '', correctIndex: 0 })

  const filtered = useMemo(() => {
    const kw = keyword.trim()
    return questions.filter((q) => q.text.includes(kw))
  }, [questions, keyword])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const pageData = filtered.slice(page * pageSize, page * pageSize + pageSize)

  const addQuestion = () => {
    if (!form.text.trim()) return
    const opts = form.optionsText.split('\n').map((s) => s.trim()).filter(Boolean)
    setQuestions([
      { id: Date.now(), text: form.text.trim(), options: opts, correctIndex: Number(form.correctIndex) || 0 },
      ...questions,
    ])
    setForm({ text: '', optionsText: '', correctIndex: 0 })
    setShowAdd(false)
    setPage(0)
  }

  const deleteQuestion = (id) => setQuestions(questions.filter((q) => q.id !== id))

  // 编辑题目
  const [editQ, setEditQ] = useState(null)
  const saveQuestion = () => {
    if (!editQ || !editQ.text.trim()) return
    const opts = (editQ.optionsText || '').split('\n').map((s) => s.trim()).filter(Boolean)
    setQuestions(questions.map((q) => q.id === editQ.id ? { ...q, text: editQ.text.trim(), options: opts, correctIndex: Number(editQ.correctIndex) || 0 } : q))
    setEditQ(null)
  }

  return (
    <div className="card">
      <div className="section-header">
        <div className="inline">
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="关键词搜索"
          />
          <button className="secondary" onClick={() => { setKeyword(''); setPage(0) }}>清空</button>
        </div>
        <button onClick={() => setShowAdd(true)}>添加题目</button>
      </div>

      {pageData.length === 0 ? (
        <div className="empty">暂无数据</div>
      ) : (
        <div className="question-list">
          {pageData.map((q) => (
            <div className="question-item" key={q.id}>
              <div className="question-title">{q.id}. {q.text}</div>
              <ul>
                {q.options.map((opt, idx) => (
                  <li key={idx}>
                    <strong>{idx + 1}.</strong> {opt}
                    {q.correctIndex === idx && <span className="tag">答案</span>}
                  </li>
                ))}
              </ul>
              <div className="actions">
                <button className="secondary" onClick={() => setEditQ({ ...q, optionsText: q.options.join('\n') })}>修改</button>
                <button className="danger" onClick={() => deleteQuestion(q.id)}>删除</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="pager">
        <button disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>上一页</button>
        <span>{page + 1}/{totalPages}</span>
        <button disabled={page + 1 >= totalPages} onClick={() => setPage((p) => p + 1)}>下一页</button>
      </div>

      <Modal
        open={showAdd}
        title="添加题目"
        onClose={() => setShowAdd(false)}
        onOk={addQuestion}
      >
        <div className="grid">
          <input
            value={form.text}
            onChange={(e) => setForm({ ...form, text: e.target.value })}
            placeholder="题目内容"
          />
          <textarea
            rows={4}
            value={form.optionsText}
            onChange={(e) => setForm({ ...form, optionsText: e.target.value })}
            placeholder="选项，每行一个"
          />
          <input
            type="number"
            min="0"
            value={form.correctIndex}
            onChange={(e) => setForm({ ...form, correctIndex: e.target.value })}
            placeholder="正确选项序号（从 0 开始）"
          />
        </div>
      </Modal>

      <Modal
        open={!!editQ}
        title="修改题目"
        onClose={() => setEditQ(null)}
        onOk={saveQuestion}
      >
        {editQ && (
          <div className="grid">
            <input
              value={editQ.text}
              onChange={(e) => setEditQ({ ...editQ, text: e.target.value })}
              placeholder="题目内容"
            />
            <textarea
              rows={4}
              value={editQ.optionsText}
              onChange={(e) => setEditQ({ ...editQ, optionsText: e.target.value })}
              placeholder="选项，每行一个"
            />
            <input
              type="number"
              min="0"
              value={editQ.correctIndex}
              onChange={(e) => setEditQ({ ...editQ, correctIndex: e.target.value })}
              placeholder="正确选项序号（从 0 开始）"
            />
          </div>
        )}
      </Modal>
    </div>
  )
}

function App() {
  const [tab, setTab] = useState('users')

  return (
    <div className="page">
      <header className="header">
        <div>
          <div className="eyebrow">管理后台</div>
          <h1 className="title">AI 急转弯 · 控制台</h1>
        </div>
        <div className="badge">管理员</div>
      </header>

      <div className="tabs">
        <button className={`tab ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>用户管理</button>
        <button className={`tab ${tab === 'questions' ? 'active' : ''}`} onClick={() => setTab('questions')}>题库管理</button>
      </div>

      {tab === 'users' ? <UsersPanel /> : <QuestionsPanel />}
    </div>
  )
}

const root = ReactDOM.createRoot(document.getElementById('root'))
root.render(<App />)
