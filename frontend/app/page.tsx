'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'

const API_URL = 'http://localhost:8000'

interface TestStep {
  id: number
  test_plan_id: number
  step_description: string
}

interface TestPlan {
  id: number
  title: string
  description: string
  test_steps: TestStep[]
}

interface GeneratedTestPlan {
  title: string
  description: string
  test_steps: string[]
}

export default function Home() {
  const [testPlans, setTestPlans] = useState<TestPlan[]>([])
  const [selectedPlan, setSelectedPlan] = useState<TestPlan | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showStepModal, setShowStepModal] = useState(false)
  const [showSuggestionsModal, setShowSuggestionsModal] = useState(false)
  const [editingStep, setEditingStep] = useState<TestStep | null>(null)
  const [formData, setFormData] = useState({ title: '', description: '' })
  const [stepFormData, setStepFormData] = useState({ step_description: '' })
  const [documentInput, setDocumentInput] = useState('')
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [showPdfModal, setShowPdfModal] = useState(false)
  const [generatedPlans, setGeneratedPlans] = useState<GeneratedTestPlan[]>([])
  const [uploadingPdf, setUploadingPdf] = useState(false)

  useEffect(() => {
    fetchTestPlans()
  }, [])

  const fetchTestPlans = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/test-plans`)
      setTestPlans(response.data)
    } catch (error) {
      console.error('Error fetching test plans:', error)
    }
  }

  const fetchTestPlan = async (id: number) => {
    try {
      const response = await axios.get(`${API_URL}/api/test-plans/${id}`)
      setSelectedPlan(response.data)
    } catch (error) {
      console.error('Error fetching test plan:', error)
    }
  }

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await axios.post(`${API_URL}/api/test-plans`, formData)
      setShowCreateModal(false)
      setFormData({ title: '', description: '' })
      fetchTestPlans()
    } catch (error) {
      console.error('Error creating test plan:', error)
    }
  }

  const handleUpdatePlan = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedPlan) return
    try {
      await axios.put(`${API_URL}/api/test-plans/${selectedPlan.id}`, formData)
      setShowEditModal(false)
      fetchTestPlans()
      fetchTestPlan(selectedPlan.id)
    } catch (error) {
      console.error('Error updating test plan:', error)
    }
  }

  const handleDeletePlan = async (id: number) => {
    if (!confirm('Are you sure you want to delete this test plan?')) return
    try {
      await axios.delete(`${API_URL}/api/test-plans/${id}`)
      if (selectedPlan?.id === id) {
        setSelectedPlan(null)
      }
      fetchTestPlans()
    } catch (error) {
      console.error('Error deleting test plan:', error)
    }
  }

  const handleCreateStep = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedPlan) return
    try {
      await axios.post(`${API_URL}/api/test-plans/${selectedPlan.id}/test-steps`, stepFormData)
      setShowStepModal(false)
      setStepFormData({ step_description: '' })
      fetchTestPlan(selectedPlan.id)
    } catch (error) {
      console.error('Error creating test step:', error)
    }
  }

  const handleUpdateStep = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingStep) return
    try {
      await axios.put(`${API_URL}/api/test-steps/${editingStep.id}`, stepFormData)
      setShowStepModal(false)
      setEditingStep(null)
      setStepFormData({ step_description: '' })
      if (selectedPlan) {
        fetchTestPlan(selectedPlan.id)
      }
    } catch (error) {
      console.error('Error updating test step:', error)
    }
  }

  const handleDeleteStep = async (id: number) => {
    if (!confirm('Are you sure you want to delete this test step?')) return
    try {
      await axios.delete(`${API_URL}/api/test-steps/${id}`)
      if (selectedPlan) {
        fetchTestPlan(selectedPlan.id)
      }
    } catch (error) {
      console.error('Error deleting test step:', error)
    }
  }

  const handleGetSuggestions = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!documentInput.trim()) return
    setLoading(true)
    try {
      const response = await axios.post(`${API_URL}/api/suggest-test-steps`, {
        document: documentInput
      })
      setSuggestions(response.data.suggestions)
    } catch (error) {
      console.error('Error getting suggestions:', error)
      setSuggestions(['Error generating suggestions. Please check your API key.'])
    } finally {
      setLoading(false)
    }
  }

  const handleAddSuggestion = (suggestion: string) => {
    if (!selectedPlan) return
    setStepFormData({ step_description: suggestion })
    setShowSuggestionsModal(false)
    setShowStepModal(true)
  }

  const openEditModal = (plan: TestPlan) => {
    setSelectedPlan(plan)
    setFormData({ title: plan.title, description: plan.description })
    setShowEditModal(true)
  }

  const openEditStepModal = (step: TestStep) => {
    setEditingStep(step)
    setStepFormData({ step_description: step.step_description })
    setShowStepModal(true)
  }

  const handleDocumentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) {
      return
    }

    const filename = file.name.toLowerCase()
    const isPdf = filename.endsWith('.pdf')
    const isMd = filename.endsWith('.md') || filename.endsWith('.markdown')

    if (!isPdf && !isMd) {
      alert('Please select a PDF or Markdown (.md) file')
      return
    }

    setUploadingPdf(true)
    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await axios.post(`${API_URL}/api/upload-document`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      setGeneratedPlans(response.data.test_plans)
      setShowPdfModal(true)
    } catch (error: any) {
      console.error('Error uploading document:', error)
      alert(error.response?.data?.detail || 'Error processing document. Please try again.')
    } finally {
      setUploadingPdf(false)
      e.target.value = ''
    }
  }

  const handleSaveGeneratedPlan = async (plan: GeneratedTestPlan) => {
    try {
      const response = await axios.post(`${API_URL}/api/test-plans`, {
        title: plan.title,
        description: plan.description
      })
      
      const testPlanId = response.data.id
      
      for (const step of plan.test_steps) {
        await axios.post(`${API_URL}/api/test-plans/${testPlanId}/test-steps`, {
          step_description: step
        })
      }
      
      fetchTestPlans()
      setGeneratedPlans(generatedPlans.filter(p => p !== plan))
      
      if (generatedPlans.length === 1) {
        setShowPdfModal(false)
      }
    } catch (error) {
      console.error('Error saving test plan:', error)
      alert('Error saving test plan. Please try again.')
    }
  }

  const handleSaveAllGeneratedPlans = async () => {
    for (const plan of generatedPlans) {
      await handleSaveGeneratedPlan(plan)
    }
  }

  return (
    <div>
      <div className="header">
        <div className="container">
          <h1>Test Plan Management Tool</h1>
        </div>
      </div>

      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
          <div>
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h2>Test Plans</h2>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <label className="btn btn-primary btn-small" style={{ cursor: uploadingPdf ? 'wait' : 'pointer', margin: 0, opacity: uploadingPdf ? 0.6 : 1 }}>
                    {uploadingPdf ? 'Processing...' : '📄 Upload Document'}
                    <input
                      type="file"
                      accept=".pdf,.md,.markdown"
                      onChange={handleDocumentUpload}
                      style={{ display: 'none' }}
                      disabled={uploadingPdf}
                    />
                  </label>
                  <button className="btn btn-primary btn-small" onClick={() => {
                    setFormData({ title: '', description: '' })
                    setShowCreateModal(true)
                  }}>
                    + New Plan
                  </button>
                </div>
              </div>

              {testPlans.length === 0 ? (
                <div className="empty-state">
                  <p>No test plans yet. Create one to get started.</p>
                </div>
              ) : (
                <div>
                  {testPlans.map(plan => (
                    <div key={plan.id} className="card" style={{ cursor: 'pointer', marginBottom: '0.5rem' }} onClick={() => fetchTestPlan(plan.id)}>
                      <h3>{plan.title}</h3>
                      <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                        {plan.description.substring(0, 100)}...
                      </p>
                      <div className="actions">
                        <button className="btn btn-secondary btn-small" onClick={(e) => {
                          e.stopPropagation()
                          openEditModal(plan)
                        }}>
                          Edit
                        </button>
                        <button className="btn btn-danger btn-small" onClick={(e) => {
                          e.stopPropagation()
                          handleDeletePlan(plan.id)
                        }}>
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            {selectedPlan ? (
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h2>{selectedPlan.title}</h2>
                  <button className="btn btn-primary btn-small" onClick={() => setShowSuggestionsModal(true)}>
                    AI Suggest Steps
                  </button>
                </div>
                <p style={{ marginBottom: '1rem', color: '#6b7280' }}>{selectedPlan.description}</p>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3>Test Steps</h3>
                  <button className="btn btn-primary btn-small" onClick={() => {
                    setEditingStep(null)
                    setStepFormData({ step_description: '' })
                    setShowStepModal(true)
                  }}>
                    + Add Step
                  </button>
                </div>

                {selectedPlan.test_steps.length === 0 ? (
                  <div className="empty-state">
                    <p>No test steps yet. Add one or use AI suggestions.</p>
                  </div>
                ) : (
                  <div>
                    {selectedPlan.test_steps.map(step => (
                      <div key={step.id} className="test-step-item">
                        <p>{step.step_description}</p>
                        <div className="actions">
                          <button className="btn btn-secondary btn-small" onClick={() => openEditStepModal(step)}>
                            Edit
                          </button>
                          <button className="btn btn-danger btn-small" onClick={() => handleDeleteStep(step.id)}>
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="card">
                <div className="empty-state">
                  <p>Select a test plan to view details and manage test steps.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showCreateModal && (
        <div className="modal" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create Test Plan</h2>
              <button className="close-btn" onClick={() => setShowCreateModal(false)}>×</button>
            </div>
            <form onSubmit={handleCreatePlan}>
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>
              <div className="actions">
                <button type="submit" className="btn btn-primary">Create</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEditModal && selectedPlan && (
        <div className="modal" onClick={() => setShowEditModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Test Plan</h2>
              <button className="close-btn" onClick={() => setShowEditModal(false)}>×</button>
            </div>
            <form onSubmit={handleUpdatePlan}>
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>
              <div className="actions">
                <button type="submit" className="btn btn-primary">Update</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowEditModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showStepModal && selectedPlan && (
        <div className="modal" onClick={() => {
          setShowStepModal(false)
          setEditingStep(null)
          setStepFormData({ step_description: '' })
        }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingStep ? 'Edit Test Step' : 'Add Test Step'}</h2>
              <button className="close-btn" onClick={() => {
                setShowStepModal(false)
                setEditingStep(null)
                setStepFormData({ step_description: '' })
              }}>×</button>
            </div>
            <form onSubmit={editingStep ? handleUpdateStep : handleCreateStep}>
              <div className="form-group">
                <label>Step Description</label>
                <textarea
                  value={stepFormData.step_description}
                  onChange={(e) => setStepFormData({ step_description: e.target.value })}
                  required
                />
              </div>
              <div className="actions">
                <button type="submit" className="btn btn-primary">{editingStep ? 'Update' : 'Add'}</button>
                <button type="button" className="btn btn-secondary" onClick={() => {
                  setShowStepModal(false)
                  setEditingStep(null)
                  setStepFormData({ step_description: '' })
                }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showSuggestionsModal && (
        <div className="modal" onClick={() => setShowSuggestionsModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>AI Test Step Suggestions</h2>
              <button className="close-btn" onClick={() => setShowSuggestionsModal(false)}>×</button>
            </div>
            <form onSubmit={handleGetSuggestions}>
              <div className="form-group">
                <label>Enter document or description</label>
                <textarea
                  value={documentInput}
                  onChange={(e) => setDocumentInput(e.target.value)}
                  placeholder="Describe the feature or functionality to test..."
                  required
                />
              </div>
              <div className="actions">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Generating...' : 'Get Suggestions'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowSuggestionsModal(false)}>Close</button>
              </div>
            </form>

            {suggestions.length > 0 && (
              <div className="suggestions-section">
                <h3>Suggested Test Steps</h3>
                <div className="suggestions-list">
                  {suggestions.map((suggestion, index) => (
                    <div key={index} className="suggestion-item">
                      <p>{suggestion}</p>
                      <button className="btn btn-primary btn-small" onClick={() => handleAddSuggestion(suggestion)}>
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showPdfModal && (
        <div className="modal" onClick={() => setShowPdfModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px' }}>
            <div className="modal-header">
              <h2>Generated Test Plans from Document</h2>
              <button className="close-btn" onClick={() => {
                setShowPdfModal(false)
                setGeneratedPlans([])
              }}>×</button>
            </div>
            
            {generatedPlans.length > 0 && (
              <div style={{ marginBottom: '1rem' }}>
                <button className="btn btn-primary" onClick={handleSaveAllGeneratedPlans}>
                  Save All Plans
                </button>
              </div>
            )}

            <div style={{ maxHeight: '70vh', overflowY: 'auto' }}>
              {generatedPlans.length === 0 ? (
                <div className="empty-state">
                  <p>No test plans generated.</p>
                </div>
              ) : (
                generatedPlans.map((plan, index) => (
                  <div key={index} className="card" style={{ marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                      <div style={{ flex: 1 }}>
                        <h3>{plan.title}</h3>
                        <p style={{ color: '#6b7280', marginBottom: '1rem' }}>{plan.description}</p>
                      </div>
                      <button className="btn btn-primary btn-small" onClick={() => handleSaveGeneratedPlan(plan)}>
                        Save Plan
                      </button>
                    </div>
                    <div>
                      <h4 style={{ fontSize: '0.875rem', marginBottom: '0.5rem', color: '#374151' }}>Test Steps:</h4>
                      <ul style={{ marginLeft: '1.5rem', marginBottom: '0' }}>
                        {plan.test_steps.map((step, stepIndex) => (
                          <li key={stepIndex} style={{ marginBottom: '0.25rem', color: '#4b5563' }}>
                            {step}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="actions" style={{ marginTop: '1rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => {
                setShowPdfModal(false)
                setGeneratedPlans([])
              }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

