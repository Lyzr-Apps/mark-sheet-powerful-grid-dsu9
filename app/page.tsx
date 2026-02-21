'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import type { AIAgentResponse } from '@/lib/aiAgent'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

import { FiPlus, FiTrash2, FiDownload, FiArrowLeft, FiFileText, FiSearch, FiEye, FiChevronRight, FiRotateCcw, FiLoader } from 'react-icons/fi'
import { HiOutlineAcademicCap, HiOutlineClipboardList, HiOutlineClock, HiOutlineStar, HiStar, HiOutlineUsers, HiOutlineCalendar, HiOutlineBookOpen, HiOutlineViewGrid, HiOutlineCheckCircle, HiOutlineXCircle, HiOutlineExclamationCircle } from 'react-icons/hi'
import { HiOutlineTrophy } from 'react-icons/hi2'

// ─── Constants ───────────────────────────────────────────────────────────────

const AGENT_ID = '699962de0fc64800c899bb84'
const STORAGE_KEY = 'marksheet_generator_history'

// ─── Interfaces ──────────────────────────────────────────────────────────────

interface SubjectEntry {
  id: string
  name: string
  max_marks: number | string
  marks_obtained: number | string
}

interface ActivityEntry {
  id: string
  activity_name: string
  achievement_level: string
}

interface MarksheetFormData {
  student_name: string
  roll_number: string
  class_name: string
  section: string
  academic_year: string
  subjects: SubjectEntry[]
  total_working_days: number | string
  days_present: number | string
  teacher_remarks: string
  class_rank: string
  section_rank: string
  co_curricular_activities: ActivityEntry[]
  discipline: number
  punctuality: number
  participation: number
  teamwork: number
}

interface MarksheetData {
  student_name?: string
  roll_number?: string
  class_name?: string
  section?: string
  academic_year?: string
  subjects?: Array<{ name?: string; max_marks?: number; marks_obtained?: number; grade?: string }>
  total_marks_obtained?: number
  total_max_marks?: number
  percentage?: number
  overall_grade?: string
  result?: string
  attendance?: { total_working_days?: number; days_present?: number; attendance_percentage?: number }
  class_rank?: string
  section_rank?: string
  co_curricular_activities?: Array<{ activity_name?: string; achievement_level?: string }>
  behavioral_assessment?: { discipline?: number; punctuality?: number; participation?: number; teamwork?: number }
  teacher_remarks?: string
  overall_assessment?: string
}

interface StoredMarksheet {
  id: string
  date: string
  data: MarksheetData
  pdfUrl?: string
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function generateId(): string {
  return Math.random().toString(36).substring(2, 10) + Date.now().toString(36)
}

function getInitialFormData(): MarksheetFormData {
  return {
    student_name: '',
    roll_number: '',
    class_name: '',
    section: '',
    academic_year: '',
    subjects: [{ id: generateId(), name: '', max_marks: 100, marks_obtained: '' }],
    total_working_days: '',
    days_present: '',
    teacher_remarks: '',
    class_rank: '',
    section_rank: '',
    co_curricular_activities: [],
    discipline: 3,
    punctuality: 3,
    participation: 3,
    teamwork: 3,
  }
}

function getSampleFormData(): MarksheetFormData {
  return {
    student_name: 'Aarav Mehta',
    roll_number: '2025-X-B-007',
    class_name: 'X',
    section: 'B',
    academic_year: '2025-2026',
    subjects: [
      { id: generateId(), name: 'Mathematics', max_marks: 100, marks_obtained: 92 },
      { id: generateId(), name: 'Science', max_marks: 100, marks_obtained: 88 },
      { id: generateId(), name: 'English', max_marks: 100, marks_obtained: 85 },
      { id: generateId(), name: 'Social Studies', max_marks: 100, marks_obtained: 79 },
      { id: generateId(), name: 'Hindi', max_marks: 100, marks_obtained: 90 },
      { id: generateId(), name: 'Computer Science', max_marks: 100, marks_obtained: 95 },
    ],
    total_working_days: 220,
    days_present: 210,
    teacher_remarks: 'Aarav is a dedicated and bright student who consistently demonstrates excellent analytical skills. He actively participates in class discussions and shows great teamwork. Keep up the outstanding work!',
    class_rank: '3',
    section_rank: '1',
    co_curricular_activities: [
      { id: generateId(), activity_name: 'Science Olympiad', achievement_level: 'Winner' },
      { id: generateId(), activity_name: 'Basketball', achievement_level: 'Participation' },
      { id: generateId(), activity_name: 'Debate Competition', achievement_level: 'Runner-up' },
    ],
    discipline: 5,
    punctuality: 4,
    participation: 5,
    teamwork: 4,
  }
}

function getSampleMarksheets(): StoredMarksheet[] {
  return [
    {
      id: 'sample-1',
      date: '2025-12-15T10:30:00Z',
      data: {
        student_name: 'Priya Sharma',
        roll_number: '2025-IX-A-012',
        class_name: 'IX',
        section: 'A',
        academic_year: '2025-2026',
        subjects: [
          { name: 'Mathematics', max_marks: 100, marks_obtained: 78, grade: 'B+' },
          { name: 'Science', max_marks: 100, marks_obtained: 82, grade: 'A' },
          { name: 'English', max_marks: 100, marks_obtained: 91, grade: 'A+' },
          { name: 'Hindi', max_marks: 100, marks_obtained: 75, grade: 'B+' },
        ],
        total_marks_obtained: 326,
        total_max_marks: 400,
        percentage: 81.5,
        overall_grade: 'A',
        result: 'Pass',
        attendance: { total_working_days: 220, days_present: 200, attendance_percentage: 90.9 },
        class_rank: '8',
        section_rank: '4',
        co_curricular_activities: [{ activity_name: 'Art Competition', achievement_level: 'Winner' }],
        behavioral_assessment: { discipline: 4, punctuality: 5, participation: 4, teamwork: 5 },
        teacher_remarks: 'Priya is a talented student with excellent communication skills.',
        overall_assessment: 'A well-rounded student showing consistent improvement.',
      },
    },
    {
      id: 'sample-2',
      date: '2025-12-10T14:15:00Z',
      data: {
        student_name: 'Rohan Gupta',
        roll_number: '2025-VIII-C-005',
        class_name: 'VIII',
        section: 'C',
        academic_year: '2025-2026',
        subjects: [
          { name: 'Mathematics', max_marks: 100, marks_obtained: 95, grade: 'A+' },
          { name: 'Science', max_marks: 100, marks_obtained: 88, grade: 'A' },
          { name: 'English', max_marks: 100, marks_obtained: 72, grade: 'B' },
        ],
        total_marks_obtained: 255,
        total_max_marks: 300,
        percentage: 85.0,
        overall_grade: 'A',
        result: 'Pass',
        attendance: { total_working_days: 220, days_present: 215, attendance_percentage: 97.7 },
        class_rank: '2',
        section_rank: '1',
        co_curricular_activities: [{ activity_name: 'Chess Club', achievement_level: 'Runner-up' }],
        behavioral_assessment: { discipline: 5, punctuality: 5, participation: 3, teamwork: 4 },
        teacher_remarks: 'Rohan excels in analytical subjects and shows great discipline.',
        overall_assessment: 'An exceptional student with strong mathematical aptitude.',
      },
    },
    {
      id: 'sample-3',
      date: '2025-12-05T09:00:00Z',
      data: {
        student_name: 'Ananya Reddy',
        roll_number: '2025-X-A-019',
        class_name: 'X',
        section: 'A',
        academic_year: '2025-2026',
        subjects: [
          { name: 'Mathematics', max_marks: 100, marks_obtained: 65, grade: 'B' },
          { name: 'Science', max_marks: 100, marks_obtained: 70, grade: 'B' },
          { name: 'English', max_marks: 100, marks_obtained: 88, grade: 'A' },
          { name: 'Hindi', max_marks: 100, marks_obtained: 82, grade: 'A' },
          { name: 'Social Studies', max_marks: 100, marks_obtained: 75, grade: 'B+' },
        ],
        total_marks_obtained: 380,
        total_max_marks: 500,
        percentage: 76.0,
        overall_grade: 'B+',
        result: 'Pass',
        attendance: { total_working_days: 220, days_present: 190, attendance_percentage: 86.4 },
        class_rank: '15',
        section_rank: '7',
        co_curricular_activities: [
          { activity_name: 'Dance Competition', achievement_level: 'Winner' },
          { activity_name: 'Volleyball', achievement_level: 'Participation' },
        ],
        behavioral_assessment: { discipline: 4, punctuality: 3, participation: 5, teamwork: 5 },
        teacher_remarks: 'Ananya has shown great improvement in languages. Needs to focus more on Science and Mathematics.',
        overall_assessment: 'A creative and enthusiastic student with room for improvement in STEM subjects.',
      },
    },
  ]
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })
  } catch {
    return dateStr
  }
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

// ─── Glass Card Component ────────────────────────────────────────────────────

function GlassCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('rounded-[0.875rem] border border-white/20 bg-white/75 backdrop-blur-[16px] shadow-sm', className)}>
      {children}
    </div>
  )
}

// ─── Rating Stars Component ─────────────────────────────────────────────────

function RatingSelector({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return (
    <div className="flex items-center justify-between">
      <Label className="text-sm font-medium text-foreground">{label}</Label>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onChange(s)}
            className="p-0.5 transition-colors"
          >
            {s <= value ? (
              <HiStar className="h-5 w-5 text-amber-400 transition-all duration-200" />
            ) : (
              <HiOutlineStar className="h-5 w-5 text-muted-foreground/30 transition-all duration-200" />
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

// ─── Rating Display Component ───────────────────────────────────────────────

function RatingDisplay({ value, label, max = 5 }: { value?: number; label: string; max?: number }) {
  const safeVal = typeof value === 'number' ? Math.min(value, max) : 0
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-sm text-muted-foreground">{label}</span>
      <div className="flex gap-0.5">
        {Array.from({ length: max }).map((_, i) => (
          i < safeVal ? (
            <HiStar key={i} className="h-4 w-4 text-amber-400" />
          ) : (
            <HiOutlineStar key={i} className="h-4 w-4 text-muted-foreground/20" />
          )
        ))}
      </div>
    </div>
  )
}

// ─── Stat Card ───────────────────────────────────────────────────────────────

function StatCard({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string; accent?: string }) {
  return (
    <GlassCard className="p-5">
      <div className="flex items-start gap-3">
        <div className={cn('rounded-xl p-2.5', accent || 'bg-primary/10 text-primary')}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-muted-foreground tracking-wide uppercase">{label}</p>
          <p className="text-xl font-semibold text-foreground mt-0.5 font-mono tracking-tight">{value}</p>
        </div>
      </div>
    </GlassCard>
  )
}

// ─── Navigation Item ─────────────────────────────────────────────────────────

function NavItem({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
        active
          ? 'bg-primary text-primary-foreground shadow-md'
          : 'text-muted-foreground hover:bg-accent hover:text-foreground'
      )}
    >
      {icon}
      <span>{label}</span>
    </button>
  )
}

// ─── ErrorBoundary ───────────────────────────────────────────────────────────

class PageErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Dashboard View ──────────────────────────────────────────────────────────

function DashboardView({
  history,
  onNavigate,
  onViewMarksheet,
}: {
  history: StoredMarksheet[]
  onNavigate: (v: string) => void
  onViewMarksheet: (m: StoredMarksheet) => void
}) {
  const recentItems = history.slice(0, 5)
  const lastDate = history.length > 0 ? formatDate(history[0].date) : 'N/A'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold font-serif tracking-tight text-foreground">Dashboard</h2>
          <p className="text-sm text-muted-foreground mt-1">Overview of your marksheet generation activity</p>
        </div>
        <Button onClick={() => onNavigate('create')} className="gap-2 rounded-xl">
          <FiPlus className="h-4 w-4" />
          Create New Marksheet
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          icon={<FiFileText className="h-5 w-5" />}
          label="Total Marksheets"
          value={String(history.length)}
          accent="bg-blue-100 text-blue-600"
        />
        <StatCard
          icon={<HiOutlineCalendar className="h-5 w-5" />}
          label="Last Generated"
          value={lastDate}
          accent="bg-emerald-100 text-emerald-600"
        />
        <StatCard
          icon={<HiOutlineUsers className="h-5 w-5" />}
          label="Unique Classes"
          value={String(new Set(history.map((h) => h.data?.class_name).filter(Boolean)).size || 0)}
          accent="bg-violet-100 text-violet-600"
        />
      </div>

      <GlassCard className="overflow-hidden">
        <div className="px-5 py-4 border-b border-border/60">
          <h3 className="font-semibold text-foreground">Recent Marksheets</h3>
        </div>
        {recentItems.length === 0 ? (
          <div className="p-12 text-center">
            <HiOutlineAcademicCap className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
            <h4 className="font-medium text-foreground mb-1">No marksheets yet</h4>
            <p className="text-sm text-muted-foreground mb-4">Create your first marksheet to get started.</p>
            <Button variant="outline" onClick={() => onNavigate('create')} className="rounded-xl gap-2">
              <FiPlus className="h-4 w-4" />
              Create Marksheet
            </Button>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student Name</TableHead>
                <TableHead>Roll No.</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Date Generated</TableHead>
                <TableHead>Result</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentItems.map((item) => (
                <TableRow key={item.id} className="cursor-pointer hover:bg-accent/50" onClick={() => onViewMarksheet(item)}>
                  <TableCell className="font-medium">{item.data?.student_name ?? 'Unknown'}</TableCell>
                  <TableCell className="font-mono text-xs">{item.data?.roll_number ?? '-'}</TableCell>
                  <TableCell>{item.data?.class_name ?? '-'} {item.data?.section ? `- ${item.data.section}` : ''}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(item.date)}</TableCell>
                  <TableCell>
                    <Badge variant={item.data?.result === 'Pass' ? 'default' : 'destructive'} className="rounded-full text-xs">
                      {item.data?.result ?? 'N/A'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="rounded-lg gap-1.5" onClick={(e) => { e.stopPropagation(); onViewMarksheet(item) }}>
                      <FiEye className="h-3.5 w-3.5" />
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </GlassCard>
    </div>
  )
}

// ─── Create Marksheet View ───────────────────────────────────────────────────

function CreateMarksheetView({
  formData,
  setFormData,
  onSubmit,
  loading,
  statusMessage,
}: {
  formData: MarksheetFormData
  setFormData: React.Dispatch<React.SetStateAction<MarksheetFormData>>
  onSubmit: () => void
  loading: boolean
  statusMessage: { type: 'success' | 'error' | 'info'; text: string } | null
}) {
  const attendancePercentage =
    Number(formData.total_working_days) > 0 && Number(formData.days_present) > 0
      ? ((Number(formData.days_present) / Number(formData.total_working_days)) * 100).toFixed(1)
      : null

  const addSubject = () => {
    setFormData((prev) => ({
      ...prev,
      subjects: [...prev.subjects, { id: generateId(), name: '', max_marks: 100, marks_obtained: '' }],
    }))
  }

  const removeSubject = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== id),
    }))
  }

  const updateSubject = (id: string, field: keyof SubjectEntry, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    }))
  }

  const addActivity = () => {
    setFormData((prev) => ({
      ...prev,
      co_curricular_activities: [
        ...prev.co_curricular_activities,
        { id: generateId(), activity_name: '', achievement_level: 'Participation' },
      ],
    }))
  }

  const removeActivity = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      co_curricular_activities: prev.co_curricular_activities.filter((a) => a.id !== id),
    }))
  }

  const updateActivity = (id: string, field: keyof ActivityEntry, value: string) => {
    setFormData((prev) => ({
      ...prev,
      co_curricular_activities: prev.co_curricular_activities.map((a) =>
        a.id === id ? { ...a, [field]: value } : a
      ),
    }))
  }

  const resetForm = () => {
    setFormData(getInitialFormData())
  }

  const classes = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
  const sections = ['A', 'B', 'C', 'D', 'E']
  const years = ['2024-2025', '2025-2026', '2026-2027']

  return (
    <ScrollArea className="h-[calc(100vh-5rem)]">
      <div className="space-y-6 pb-8 pr-4">
        <div>
          <h2 className="text-2xl font-semibold font-serif tracking-tight text-foreground">Create Marksheet</h2>
          <p className="text-sm text-muted-foreground mt-1">Fill in the student details below to generate a complete marksheet report.</p>
        </div>

        {statusMessage && (
          <div
            className={cn(
              'flex items-center gap-2 px-4 py-3 rounded-xl text-sm border',
              statusMessage.type === 'error' && 'bg-red-50 border-red-200 text-red-700',
              statusMessage.type === 'success' && 'bg-emerald-50 border-emerald-200 text-emerald-700',
              statusMessage.type === 'info' && 'bg-blue-50 border-blue-200 text-blue-700'
            )}
          >
            {statusMessage.type === 'error' && <HiOutlineXCircle className="h-4 w-4 flex-shrink-0" />}
            {statusMessage.type === 'success' && <HiOutlineCheckCircle className="h-4 w-4 flex-shrink-0" />}
            {statusMessage.type === 'info' && <HiOutlineExclamationCircle className="h-4 w-4 flex-shrink-0" />}
            {statusMessage.text}
          </div>
        )}

        {/* Student Details */}
        <GlassCard>
          <div className="p-5 border-b border-border/40">
            <div className="flex items-center gap-2">
              <HiOutlineAcademicCap className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-foreground">Student Details</h3>
            </div>
          </div>
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="student_name" className="text-sm">Student Name <span className="text-destructive">*</span></Label>
              <Input
                id="student_name"
                placeholder="Enter full name"
                value={formData.student_name}
                onChange={(e) => setFormData((prev) => ({ ...prev, student_name: e.target.value }))}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="roll_number" className="text-sm">Roll Number <span className="text-destructive">*</span></Label>
              <Input
                id="roll_number"
                placeholder="e.g., 2025-X-A-012"
                value={formData.roll_number}
                onChange={(e) => setFormData((prev) => ({ ...prev, roll_number: e.target.value }))}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Class <span className="text-destructive">*</span></Label>
              <Select value={formData.class_name} onValueChange={(v) => setFormData((prev) => ({ ...prev, class_name: v }))}>
                <SelectTrigger className="rounded-xl"><SelectValue placeholder="Select class" /></SelectTrigger>
                <SelectContent>
                  {classes.map((c) => <SelectItem key={c} value={c}>Class {c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Section <span className="text-destructive">*</span></Label>
              <Select value={formData.section} onValueChange={(v) => setFormData((prev) => ({ ...prev, section: v }))}>
                <SelectTrigger className="rounded-xl"><SelectValue placeholder="Select section" /></SelectTrigger>
                <SelectContent>
                  {sections.map((s) => <SelectItem key={s} value={s}>Section {s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Academic Year <span className="text-destructive">*</span></Label>
              <Select value={formData.academic_year} onValueChange={(v) => setFormData((prev) => ({ ...prev, academic_year: v }))}>
                <SelectTrigger className="rounded-xl"><SelectValue placeholder="Select year" /></SelectTrigger>
                <SelectContent>
                  {years.map((y) => <SelectItem key={y} value={y}>{y}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </GlassCard>

        {/* Subject-wise Marks */}
        <GlassCard>
          <div className="p-5 border-b border-border/40 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HiOutlineBookOpen className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-foreground">Subject-wise Marks</h3>
            </div>
            <Button variant="outline" size="sm" onClick={addSubject} className="rounded-xl gap-1.5">
              <FiPlus className="h-3.5 w-3.5" />
              Add Subject
            </Button>
          </div>
          <div className="p-5 space-y-3">
            {formData.subjects.map((subject, idx) => (
              <div key={subject.id} className="flex items-end gap-3">
                <div className="flex-1 space-y-1.5">
                  {idx === 0 && <Label className="text-xs text-muted-foreground">Subject Name</Label>}
                  <Input
                    placeholder="e.g., Mathematics"
                    value={subject.name}
                    onChange={(e) => updateSubject(subject.id, 'name', e.target.value)}
                    className="rounded-xl"
                  />
                </div>
                <div className="w-28 space-y-1.5">
                  {idx === 0 && <Label className="text-xs text-muted-foreground">Max Marks</Label>}
                  <Input
                    type="number"
                    placeholder="100"
                    value={subject.max_marks}
                    onChange={(e) => updateSubject(subject.id, 'max_marks', e.target.value)}
                    className="rounded-xl font-mono"
                  />
                </div>
                <div className="w-28 space-y-1.5">
                  {idx === 0 && <Label className="text-xs text-muted-foreground">Obtained</Label>}
                  <Input
                    type="number"
                    placeholder="0"
                    value={subject.marks_obtained}
                    onChange={(e) => updateSubject(subject.id, 'marks_obtained', e.target.value)}
                    className="rounded-xl font-mono"
                  />
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeSubject(subject.id)}
                  disabled={formData.subjects.length <= 1}
                  className="rounded-xl text-muted-foreground hover:text-destructive flex-shrink-0"
                >
                  <FiTrash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Attendance */}
        <GlassCard>
          <div className="p-5 border-b border-border/40">
            <div className="flex items-center gap-2">
              <HiOutlineClipboardList className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-foreground">Attendance</h3>
            </div>
          </div>
          <div className="p-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div className="space-y-1.5">
                <Label className="text-sm">Total Working Days</Label>
                <Input
                  type="number"
                  placeholder="e.g., 220"
                  value={formData.total_working_days}
                  onChange={(e) => setFormData((prev) => ({ ...prev, total_working_days: e.target.value }))}
                  className="rounded-xl font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">Days Present</Label>
                <Input
                  type="number"
                  placeholder="e.g., 205"
                  value={formData.days_present}
                  onChange={(e) => setFormData((prev) => ({ ...prev, days_present: e.target.value }))}
                  className="rounded-xl font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm text-muted-foreground">Attendance %</Label>
                <div className="flex items-center gap-3 h-10">
                  {attendancePercentage ? (
                    <>
                      <Progress value={parseFloat(attendancePercentage)} className="h-2.5 flex-1" />
                      <span className="font-mono text-sm font-semibold text-foreground w-16 text-right">{attendancePercentage}%</span>
                    </>
                  ) : (
                    <span className="text-sm text-muted-foreground">Enter days to calculate</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Rankings */}
        <GlassCard>
          <div className="p-5 border-b border-border/40">
            <div className="flex items-center gap-2">
              <HiOutlineTrophy className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-foreground">Rankings</h3>
            </div>
          </div>
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-sm">Class Rank (optional)</Label>
              <Input
                type="number"
                placeholder="e.g., 5"
                value={formData.class_rank}
                onChange={(e) => setFormData((prev) => ({ ...prev, class_rank: e.target.value }))}
                className="rounded-xl font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm">Section Rank (optional)</Label>
              <Input
                type="number"
                placeholder="e.g., 3"
                value={formData.section_rank}
                onChange={(e) => setFormData((prev) => ({ ...prev, section_rank: e.target.value }))}
                className="rounded-xl font-mono"
              />
            </div>
          </div>
        </GlassCard>

        {/* Co-curricular Activities */}
        <GlassCard>
          <div className="p-5 border-b border-border/40 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HiOutlineTrophy className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-foreground">Co-curricular Activities</h3>
            </div>
            <Button variant="outline" size="sm" onClick={addActivity} className="rounded-xl gap-1.5">
              <FiPlus className="h-3.5 w-3.5" />
              Add Activity
            </Button>
          </div>
          <div className="p-5 space-y-3">
            {formData.co_curricular_activities.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No activities added. Click &quot;Add Activity&quot; to include co-curricular details.</p>
            ) : (
              formData.co_curricular_activities.map((activity, idx) => (
                <div key={activity.id} className="flex items-end gap-3">
                  <div className="flex-1 space-y-1.5">
                    {idx === 0 && <Label className="text-xs text-muted-foreground">Activity Name</Label>}
                    <Input
                      placeholder="e.g., Debate Competition"
                      value={activity.activity_name}
                      onChange={(e) => updateActivity(activity.id, 'activity_name', e.target.value)}
                      className="rounded-xl"
                    />
                  </div>
                  <div className="w-44 space-y-1.5">
                    {idx === 0 && <Label className="text-xs text-muted-foreground">Achievement Level</Label>}
                    <Select
                      value={activity.achievement_level}
                      onValueChange={(v) => updateActivity(activity.id, 'achievement_level', v)}
                    >
                      <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Participation">Participation</SelectItem>
                        <SelectItem value="Winner">Winner</SelectItem>
                        <SelectItem value="Runner-up">Runner-up</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeActivity(activity.id)}
                    className="rounded-xl text-muted-foreground hover:text-destructive flex-shrink-0"
                  >
                    <FiTrash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </GlassCard>

        {/* Behavioral Assessment */}
        <GlassCard>
          <div className="p-5 border-b border-border/40">
            <div className="flex items-center gap-2">
              <HiOutlineStar className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-foreground">Behavioral Assessment</h3>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Rate on a scale of 1-5 stars</p>
          </div>
          <div className="p-5 space-y-4">
            <RatingSelector
              label="Discipline"
              value={formData.discipline}
              onChange={(v) => setFormData((prev) => ({ ...prev, discipline: v }))}
            />
            <Separator />
            <RatingSelector
              label="Punctuality"
              value={formData.punctuality}
              onChange={(v) => setFormData((prev) => ({ ...prev, punctuality: v }))}
            />
            <Separator />
            <RatingSelector
              label="Participation"
              value={formData.participation}
              onChange={(v) => setFormData((prev) => ({ ...prev, participation: v }))}
            />
            <Separator />
            <RatingSelector
              label="Teamwork"
              value={formData.teamwork}
              onChange={(v) => setFormData((prev) => ({ ...prev, teamwork: v }))}
            />
          </div>
        </GlassCard>

        {/* Teacher Remarks */}
        <GlassCard>
          <div className="p-5 border-b border-border/40">
            <div className="flex items-center gap-2">
              <HiOutlineClipboardList className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-foreground">Teacher Remarks</h3>
            </div>
          </div>
          <div className="p-5 space-y-2">
            <Textarea
              placeholder="Enter general remarks about the student's performance, behavior, and potential areas for improvement..."
              value={formData.teacher_remarks}
              onChange={(e) => setFormData((prev) => ({ ...prev, teacher_remarks: e.target.value }))}
              rows={4}
              className="rounded-xl resize-none"
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground text-right">{formData.teacher_remarks.length}/500 characters</p>
          </div>
        </GlassCard>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 pt-2">
          <Button
            onClick={onSubmit}
            disabled={loading || !formData.student_name || !formData.class_name}
            className="gap-2 rounded-xl px-8"
          >
            {loading ? (
              <>
                <FiLoader className="h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <FiFileText className="h-4 w-4" />
                Generate Marksheet
              </>
            )}
          </Button>
          <Button variant="outline" onClick={resetForm} disabled={loading} className="gap-2 rounded-xl">
            <FiRotateCcw className="h-4 w-4" />
            Reset Form
          </Button>
        </div>
      </div>
    </ScrollArea>
  )
}

// ─── Marksheet Preview View ─────────────────────────────────────────────────

function MarksheetPreviewView({
  marksheet,
  loading,
  onNavigate,
}: {
  marksheet: StoredMarksheet | null
  loading: boolean
  onNavigate: (v: string) => void
}) {
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-64" />
        </div>
        <GlassCard className="p-6 space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-6 w-1/2" />
          <div className="grid grid-cols-2 gap-4 mt-4">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </GlassCard>
      </div>
    )
  }

  if (!marksheet) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-center">
        <FiFileText className="h-16 w-16 text-muted-foreground/20 mb-4" />
        <h3 className="font-semibold text-foreground mb-1">No Marksheet Selected</h3>
        <p className="text-sm text-muted-foreground mb-4">Create or select a marksheet to preview.</p>
        <Button onClick={() => onNavigate('create')} className="gap-2 rounded-xl">
          <FiPlus className="h-4 w-4" />
          Create Marksheet
        </Button>
      </div>
    )
  }

  const d = marksheet.data
  const subjects = Array.isArray(d?.subjects) ? d.subjects : []
  const activities = Array.isArray(d?.co_curricular_activities) ? d.co_curricular_activities : []
  const behavior = d?.behavioral_assessment
  const attendance = d?.attendance

  return (
    <ScrollArea className="h-[calc(100vh-5rem)]">
      <div className="space-y-6 pb-8 pr-4">
        {/* Action Bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => onNavigate('dashboard')} className="rounded-xl">
              <FiArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h2 className="text-2xl font-semibold font-serif tracking-tight text-foreground">Marksheet Preview</h2>
              <p className="text-sm text-muted-foreground mt-0.5">Generated on {formatDate(marksheet.date)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {marksheet.pdfUrl && (
              <Button variant="outline" asChild className="gap-2 rounded-xl">
                <a href={marksheet.pdfUrl} target="_blank" rel="noopener noreferrer">
                  <FiDownload className="h-4 w-4" />
                  Download PDF
                </a>
              </Button>
            )}
            <Button onClick={() => onNavigate('create')} className="gap-2 rounded-xl">
              <FiPlus className="h-4 w-4" />
              Generate Another
            </Button>
          </div>
        </div>

        {/* Marksheet Document */}
        <GlassCard className="overflow-hidden">
          {/* School Header */}
          <div className="bg-primary text-primary-foreground p-6 text-center">
            <h1 className="text-xl font-bold font-serif tracking-wide uppercase">Student Progress Report</h1>
            <p className="text-primary-foreground/70 text-sm mt-1">Academic Year: {d?.academic_year ?? 'N/A'}</p>
          </div>

          {/* Student Info Block */}
          <div className="p-6 border-b border-border/40">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Student Name</p>
                <p className="font-semibold text-foreground mt-0.5">{d?.student_name ?? 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Roll Number</p>
                <p className="font-mono text-sm font-medium text-foreground mt-0.5">{d?.roll_number ?? 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Class & Section</p>
                <p className="font-semibold text-foreground mt-0.5">{d?.class_name ?? '-'} - {d?.section ?? '-'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Result</p>
                <Badge
                  variant={d?.result === 'Pass' ? 'default' : 'destructive'}
                  className="mt-1 rounded-full px-3 text-xs font-semibold"
                >
                  {d?.result ?? 'N/A'}
                </Badge>
              </div>
            </div>
          </div>

          {/* Marks Table */}
          <div className="p-6 border-b border-border/40">
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <HiOutlineBookOpen className="h-4 w-4 text-primary" />
              Subject-wise Performance
            </h3>
            {subjects.length > 0 ? (
              <div className="rounded-xl border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-semibold">Subject</TableHead>
                      <TableHead className="text-center font-semibold">Max Marks</TableHead>
                      <TableHead className="text-center font-semibold">Marks Obtained</TableHead>
                      <TableHead className="text-center font-semibold">Grade</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {subjects.map((subj, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium">{subj?.name ?? '-'}</TableCell>
                        <TableCell className="text-center font-mono">{subj?.max_marks ?? '-'}</TableCell>
                        <TableCell className="text-center font-mono font-semibold">{subj?.marks_obtained ?? '-'}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant="secondary" className="rounded-full text-xs font-semibold">
                            {subj?.grade ?? '-'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="bg-muted/30 font-semibold">
                      <TableCell>Total</TableCell>
                      <TableCell className="text-center font-mono">{d?.total_max_marks ?? '-'}</TableCell>
                      <TableCell className="text-center font-mono">{d?.total_marks_obtained ?? '-'}</TableCell>
                      <TableCell className="text-center">
                        <Badge className="rounded-full text-xs">{d?.overall_grade ?? '-'}</Badge>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No subject data available.</p>
            )}

            {/* Percentage */}
            {typeof d?.percentage === 'number' && (
              <div className="mt-4 flex items-center gap-4">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-muted-foreground">Overall Percentage</span>
                    <span className="font-mono font-bold text-lg text-foreground">{d.percentage.toFixed(1)}%</span>
                  </div>
                  <Progress value={d.percentage} className="h-3" />
                </div>
              </div>
            )}
          </div>

          {/* Attendance & Rankings */}
          <div className="p-6 border-b border-border/40 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Attendance */}
            <div>
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <HiOutlineClipboardList className="h-4 w-4 text-primary" />
                Attendance Summary
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Total Working Days</span>
                  <span className="font-mono font-medium">{attendance?.total_working_days ?? '-'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Days Present</span>
                  <span className="font-mono font-medium">{attendance?.days_present ?? '-'}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-foreground">Attendance Percentage</span>
                  <span className="font-mono font-bold text-foreground">
                    {typeof attendance?.attendance_percentage === 'number'
                      ? `${attendance.attendance_percentage.toFixed(1)}%`
                      : '-'}
                  </span>
                </div>
                {typeof attendance?.attendance_percentage === 'number' && (
                  <Progress value={attendance.attendance_percentage} className="h-2 mt-1" />
                )}
              </div>
            </div>

            {/* Rankings */}
            <div>
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <HiOutlineTrophy className="h-4 w-4 text-primary" />
                Rankings
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between bg-muted/40 rounded-xl p-3">
                  <span className="text-sm text-muted-foreground">Class Rank</span>
                  <span className="font-mono text-lg font-bold text-foreground">#{d?.class_rank ?? '-'}</span>
                </div>
                <div className="flex items-center justify-between bg-muted/40 rounded-xl p-3">
                  <span className="text-sm text-muted-foreground">Section Rank</span>
                  <span className="font-mono text-lg font-bold text-foreground">#{d?.section_rank ?? '-'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Co-curricular Activities */}
          {activities.length > 0 && (
            <div className="p-6 border-b border-border/40">
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <HiOutlineTrophy className="h-4 w-4 text-primary" />
                Co-curricular Activities
              </h3>
              <div className="flex flex-wrap gap-2">
                {activities.map((act, i) => (
                  <Badge key={i} variant="outline" className="rounded-full px-3 py-1.5 text-sm gap-1.5">
                    {act?.activity_name ?? 'Activity'}
                    <span className="text-xs text-muted-foreground">({act?.achievement_level ?? '-'})</span>
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Behavioral Assessment */}
          {behavior && (
            <div className="p-6 border-b border-border/40">
              <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                <HiOutlineStar className="h-4 w-4 text-primary" />
                Behavioral Assessment
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1">
                <RatingDisplay label="Discipline" value={behavior?.discipline} />
                <RatingDisplay label="Punctuality" value={behavior?.punctuality} />
                <RatingDisplay label="Participation" value={behavior?.participation} />
                <RatingDisplay label="Teamwork" value={behavior?.teamwork} />
              </div>
            </div>
          )}

          {/* Teacher Remarks */}
          {d?.teacher_remarks && (
            <div className="p-6 border-b border-border/40">
              <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                <HiOutlineClipboardList className="h-4 w-4 text-primary" />
                Teacher Remarks
              </h3>
              <div className="bg-muted/30 rounded-xl p-4 text-sm text-foreground leading-relaxed italic">
                &ldquo;{d.teacher_remarks}&rdquo;
              </div>
            </div>
          )}

          {/* Overall Assessment */}
          {d?.overall_assessment && (
            <div className="p-6">
              <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                <HiOutlineCheckCircle className="h-4 w-4 text-primary" />
                Overall Assessment
              </h3>
              <div className="text-sm text-foreground leading-relaxed">
                {renderMarkdown(d.overall_assessment)}
              </div>
            </div>
          )}
        </GlassCard>
      </div>
    </ScrollArea>
  )
}

// ─── History View ────────────────────────────────────────────────────────────

function HistoryView({
  history,
  onViewMarksheet,
}: {
  history: StoredMarksheet[]
  onViewMarksheet: (m: StoredMarksheet) => void
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterClass, setFilterClass] = useState('all')
  const [filterSection, setFilterSection] = useState('all')
  const [filterYear, setFilterYear] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const perPage = 10

  const filtered = history.filter((item) => {
    const matchesSearch =
      !searchQuery ||
      (item.data?.student_name ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.data?.roll_number ?? '').toLowerCase().includes(searchQuery.toLowerCase())
    const matchesClass = filterClass === 'all' || item.data?.class_name === filterClass
    const matchesSection = filterSection === 'all' || item.data?.section === filterSection
    const matchesYear = filterYear === 'all' || item.data?.academic_year === filterYear
    return matchesSearch && matchesClass && matchesSection && matchesYear
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage))
  const safePage = Math.min(currentPage, totalPages)
  const paginated = filtered.slice((safePage - 1) * perPage, safePage * perPage)

  const uniqueClasses = Array.from(new Set(history.map((h) => h.data?.class_name).filter(Boolean))) as string[]
  const uniqueSections = Array.from(new Set(history.map((h) => h.data?.section).filter(Boolean))) as string[]
  const uniqueYears = Array.from(new Set(history.map((h) => h.data?.academic_year).filter(Boolean))) as string[]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold font-serif tracking-tight text-foreground">History</h2>
        <p className="text-sm text-muted-foreground mt-1">View and manage all generated marksheets</p>
      </div>

      {/* Filters */}
      <GlassCard className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex-1 min-w-[200px] relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or roll number..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1) }}
              className="pl-9 rounded-xl"
            />
          </div>
          <Select value={filterClass} onValueChange={(v) => { setFilterClass(v); setCurrentPage(1) }}>
            <SelectTrigger className="w-36 rounded-xl"><SelectValue placeholder="Class" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Classes</SelectItem>
              {uniqueClasses.map((c) => <SelectItem key={c} value={c}>Class {c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterSection} onValueChange={(v) => { setFilterSection(v); setCurrentPage(1) }}>
            <SelectTrigger className="w-36 rounded-xl"><SelectValue placeholder="Section" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sections</SelectItem>
              {uniqueSections.map((s) => <SelectItem key={s} value={s}>Section {s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterYear} onValueChange={(v) => { setFilterYear(v); setCurrentPage(1) }}>
            <SelectTrigger className="w-40 rounded-xl"><SelectValue placeholder="Year" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Years</SelectItem>
              {uniqueYears.map((y) => <SelectItem key={y} value={y}>{y}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </GlassCard>

      {/* Results Table */}
      <GlassCard className="overflow-hidden">
        {paginated.length === 0 ? (
          <div className="p-12 text-center">
            <HiOutlineClock className="h-12 w-12 text-muted-foreground/20 mx-auto mb-3" />
            <h4 className="font-medium text-foreground mb-1">No marksheets found</h4>
            <p className="text-sm text-muted-foreground">
              {history.length === 0
                ? 'Generate your first marksheet to see it here.'
                : 'No results match your current filters.'}
            </p>
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student Name</TableHead>
                  <TableHead>Roll No.</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Section</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Result</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.data?.student_name ?? 'Unknown'}</TableCell>
                    <TableCell className="font-mono text-xs">{item.data?.roll_number ?? '-'}</TableCell>
                    <TableCell>{item.data?.class_name ?? '-'}</TableCell>
                    <TableCell>{item.data?.section ?? '-'}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{item.data?.academic_year ?? '-'}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{formatDate(item.date)}</TableCell>
                    <TableCell>
                      <Badge variant={item.data?.result === 'Pass' ? 'default' : 'destructive'} className="rounded-full text-xs">
                        {item.data?.result ?? 'N/A'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="sm" className="rounded-lg gap-1.5" onClick={() => onViewMarksheet(item)}>
                          <FiEye className="h-3.5 w-3.5" />
                          View
                        </Button>
                        {item.pdfUrl && (
                          <Button variant="ghost" size="sm" className="rounded-lg gap-1.5" asChild>
                            <a href={item.pdfUrl} target="_blank" rel="noopener noreferrer">
                              <FiDownload className="h-3.5 w-3.5" />
                            </a>
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-border/40">
                <p className="text-xs text-muted-foreground">
                  Showing {(safePage - 1) * perPage + 1}-{Math.min(safePage * perPage, filtered.length)} of {filtered.length}
                </p>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={safePage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg text-xs"
                  >
                    Previous
                  </Button>
                  <span className="text-xs text-muted-foreground px-2">
                    {safePage} / {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={safePage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="rounded-lg text-xs"
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </GlassCard>
    </div>
  )
}

// ─── Agent Status Panel ──────────────────────────────────────────────────────

function AgentStatusPanel({ activeAgentId }: { activeAgentId: string | null }) {
  const isActive = activeAgentId === AGENT_ID
  return (
    <div className="mt-auto pt-4 border-t border-border/40">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground/60 font-medium mb-2 px-1">Powered by</p>
      <div className="flex items-center gap-2.5 px-1">
        <div className={cn('h-2 w-2 rounded-full flex-shrink-0', isActive ? 'bg-emerald-500 animate-pulse' : 'bg-muted-foreground/30')} />
        <div className="min-w-0">
          <p className="text-xs font-medium text-foreground truncate">Marksheet Generator Agent</p>
          <p className="text-[10px] text-muted-foreground truncate">Generates structured report cards</p>
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════════════

export default function Page() {
  const [activeView, setActiveView] = useState<string>('dashboard')
  const [formData, setFormData] = useState<MarksheetFormData>(getInitialFormData)
  const [history, setHistory] = useState<StoredMarksheet[]>([])
  const [selectedMarksheet, setSelectedMarksheet] = useState<StoredMarksheet | null>(null)
  const [loading, setLoading] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null)
  const [sampleData, setSampleData] = useState(false)
  const [hydrated, setHydrated] = useState(false)

  // Load history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setHistory(parsed)
        }
      }
    } catch {
      // ignore parse errors
    }
    setHydrated(true)
  }, [])

  // Persist history to localStorage
  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
    } catch {
      // ignore storage errors
    }
  }, [history, hydrated])

  // Toggle sample data
  useEffect(() => {
    if (sampleData) {
      setFormData(getSampleFormData())
      setHistory((prev) => {
        const sampleIds = getSampleMarksheets().map((s) => s.id)
        const withoutSamples = prev.filter((p) => !sampleIds.includes(p.id))
        return [...getSampleMarksheets(), ...withoutSamples]
      })
    } else {
      setFormData(getInitialFormData())
      setHistory((prev) => {
        const sampleIds = getSampleMarksheets().map((s) => s.id)
        return prev.filter((p) => !sampleIds.includes(p.id))
      })
    }
  }, [sampleData])

  const navigateTo = useCallback((view: string) => {
    setActiveView(view)
    setStatusMessage(null)
  }, [])

  const viewMarksheet = useCallback((m: StoredMarksheet) => {
    setSelectedMarksheet(m)
    setActiveView('preview')
  }, [])

  const handleSubmit = useCallback(async () => {
    if (!formData.student_name.trim()) {
      setStatusMessage({ type: 'error', text: 'Student name is required.' })
      return
    }
    if (!formData.class_name) {
      setStatusMessage({ type: 'error', text: 'Please select a class.' })
      return
    }
    if (!formData.section) {
      setStatusMessage({ type: 'error', text: 'Please select a section.' })
      return
    }

    const validSubjects = formData.subjects.filter((s) => s.name.trim() && Number(s.marks_obtained) >= 0)
    if (validSubjects.length === 0) {
      setStatusMessage({ type: 'error', text: 'Please add at least one subject with marks.' })
      return
    }

    setLoading(true)
    setStatusMessage({ type: 'info', text: 'Generating marksheet... This may take a moment.' })
    setActiveAgentId(AGENT_ID)

    // Construct message
    const subjectsText = validSubjects
      .map((s, i) => `${i + 1}. ${s.name} - Max: ${s.max_marks}, Obtained: ${s.marks_obtained}`)
      .join('\n')

    const activitiesText =
      formData.co_curricular_activities.length > 0
        ? formData.co_curricular_activities
            .filter((a) => a.activity_name.trim())
            .map((a, i) => `${i + 1}. ${a.activity_name} - ${a.achievement_level}`)
            .join('\n')
        : 'None'

    const message = `Generate a marksheet for the following student:
Student Name: ${formData.student_name}
Roll Number: ${formData.roll_number || 'N/A'}
Class: ${formData.class_name}
Section: ${formData.section}
Academic Year: ${formData.academic_year || '2025-2026'}

Subject-wise Marks:
${subjectsText}

Attendance: Total Working Days: ${formData.total_working_days || 'N/A'}, Days Present: ${formData.days_present || 'N/A'}
Teacher Remarks: ${formData.teacher_remarks || 'N/A'}
Class Rank: ${formData.class_rank || 'N/A'}, Section Rank: ${formData.section_rank || 'N/A'}

Co-curricular Activities:
${activitiesText}

Behavioral Assessment (1-5 scale):
Discipline: ${formData.discipline}, Punctuality: ${formData.punctuality}, Participation: ${formData.participation}, Teamwork: ${formData.teamwork}`

    try {
      const result: AIAgentResponse = await callAIAgent(message, AGENT_ID)

      if (result.success) {
        const data = result?.response?.result as MarksheetData | undefined

        const pdfFiles = Array.isArray(result?.module_outputs?.artifact_files)
          ? result.module_outputs!.artifact_files
          : []
        const pdfUrl = pdfFiles.length > 0 ? pdfFiles[0]?.file_url : undefined

        const newMarksheet: StoredMarksheet = {
          id: generateId(),
          date: new Date().toISOString(),
          data: data ?? {},
          pdfUrl,
        }

        setHistory((prev) => [newMarksheet, ...prev])
        setSelectedMarksheet(newMarksheet)
        setActiveView('preview')
        setStatusMessage({ type: 'success', text: 'Marksheet generated successfully!' })
        setFormData(getInitialFormData())
      } else {
        setStatusMessage({
          type: 'error',
          text: result?.error || result?.response?.message || 'Failed to generate marksheet. Please try again.',
        })
      }
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'An unexpected error occurred.',
      })
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [formData])

  return (
    <PageErrorBoundary>
      <div className="min-h-screen bg-background text-foreground" style={{ letterSpacing: '-0.01em', lineHeight: '1.55' }}>
        <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, hsl(210 20% 97%) 0%, hsl(220 25% 95%) 35%, hsl(200 20% 96%) 70%, hsl(230 15% 97%) 100%)' }}>
          <div className="flex min-h-screen">
            {/* Sidebar */}
            <aside className="w-64 flex-shrink-0 border-r border-border/50 bg-white/60 backdrop-blur-[16px] p-5 flex flex-col" style={{ borderRight: '1px solid rgba(255,255,255,0.18)' }}>
              {/* Branding */}
              <div className="flex items-center gap-3 mb-8">
                <div className="h-9 w-9 rounded-xl bg-primary flex items-center justify-center">
                  <HiOutlineAcademicCap className="h-5 w-5 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="font-serif font-bold text-foreground text-base tracking-tight leading-tight">Marksheet</h1>
                  <p className="text-[10px] text-muted-foreground tracking-wider uppercase">Generator</p>
                </div>
              </div>

              {/* Navigation */}
              <nav className="space-y-1.5">
                <NavItem
                  icon={<HiOutlineViewGrid className="h-4 w-4" />}
                  label="Dashboard"
                  active={activeView === 'dashboard'}
                  onClick={() => navigateTo('dashboard')}
                />
                <NavItem
                  icon={<HiOutlineClipboardList className="h-4 w-4" />}
                  label="Create Marksheet"
                  active={activeView === 'create'}
                  onClick={() => navigateTo('create')}
                />
                <NavItem
                  icon={<HiOutlineClock className="h-4 w-4" />}
                  label="History"
                  active={activeView === 'history'}
                  onClick={() => navigateTo('history')}
                />
              </nav>

              {/* Agent Status */}
              <AgentStatusPanel activeAgentId={activeAgentId} />
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col min-w-0">
              {/* Top Header */}
              <header className="h-16 flex-shrink-0 border-b border-border/40 bg-white/40 backdrop-blur-md px-6 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <HiOutlineAcademicCap className="h-4 w-4" />
                  <FiChevronRight className="h-3 w-3" />
                  <span className="font-medium text-foreground capitalize">
                    {activeView === 'preview' ? 'Marksheet Preview' : activeView === 'create' ? 'Create Marksheet' : activeView}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer select-none">Sample Data</Label>
                  <Switch
                    id="sample-toggle"
                    checked={sampleData}
                    onCheckedChange={setSampleData}
                  />
                </div>
              </header>

              {/* Content Area */}
              <div className="flex-1 p-6 overflow-hidden">
                {activeView === 'dashboard' && (
                  <DashboardView
                    history={history}
                    onNavigate={navigateTo}
                    onViewMarksheet={viewMarksheet}
                  />
                )}
                {activeView === 'create' && (
                  <CreateMarksheetView
                    formData={formData}
                    setFormData={setFormData}
                    onSubmit={handleSubmit}
                    loading={loading}
                    statusMessage={statusMessage}
                  />
                )}
                {activeView === 'preview' && (
                  <MarksheetPreviewView
                    marksheet={selectedMarksheet}
                    loading={loading}
                    onNavigate={navigateTo}
                  />
                )}
                {activeView === 'history' && (
                  <HistoryView
                    history={history}
                    onViewMarksheet={viewMarksheet}
                  />
                )}
              </div>
            </main>
          </div>
        </div>
      </div>
    </PageErrorBoundary>
  )
}
