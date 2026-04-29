import { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import CardContent from '@mui/material/CardContent';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Grid from '@mui/material/Grid';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import StepContent from '@mui/material/StepContent';


import Iconify from 'src/components/iconify';
import { useSettingsContext } from 'src/components/settings';

// ----------------------------------------------------------------------

interface StepInstruction {
  id: string;
  stepNumber: number;
  title: string;
  description: string;
  image?: string;
  videoUrl?: string;
  estimatedTime?: number;
  isOptional: boolean;
}

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  tags: string[];
  isActive: boolean;
  order: number;
}

interface Promotion {
  id: string;
  title: string;
  description: string;
  type: 'discount' | 'bogo' | 'free_item' | 'special_offer';
  value: number;
  isPercentage: boolean;
  startDate: string;
  endDate: string;
  conditions?: string[];
  targetAudience?: string[];
  isActive: boolean;
  image?: string;
  steps: StepInstruction[];
}

export default function PromotionsManagementView() {
  const settings = useSettingsContext();

  const [activeTab, setActiveTab] = useState(0);
  const [promotions, setPromotions] = useState<Promotion[]>([
    {
      id: '1',
      title: 'Summer Special - 20% Off',
      description: 'Get 20% off on all summer menu items',
      type: 'discount',
      value: 20,
      isPercentage: true,
      startDate: '2024-06-01',
      endDate: '2024-08-31',
      conditions: ['Minimum order $50', 'Valid for dine-in only'],
      targetAudience: ['New customers', 'Returning customers'],
      isActive: true,
      steps: [
        {
          id: '1',
          stepNumber: 1,
          title: 'Visit our restaurant',
          description: 'Come to our location during business hours',
          estimatedTime: 5,
          isOptional: false,
        },
        {
          id: '2',
          stepNumber: 2,
          title: 'Order summer menu items',
          description: 'Select items from our summer special menu',
          estimatedTime: 10,
          isOptional: false,
        },
        {
          id: '3',
          stepNumber: 3,
          title: 'Mention the promotion',
          description: 'Tell our staff about the summer special offer',
          estimatedTime: 2,
          isOptional: false,
        },
      ],
    },
  ]);

  const [faqs, setFaqs] = useState<FAQ[]>([
    {
      id: '1',
      question: 'How do I redeem a promotion?',
      answer: 'Simply mention the promotion code or name to our staff when placing your order.',
      category: 'General',
      tags: ['promotion', 'redemption'],
      isActive: true,
      order: 1,
    },
    {
      id: '2',
      question: 'Can I combine multiple promotions?',
      answer: 'No, only one promotion can be applied per order unless otherwise specified.',
      category: 'General',
      tags: ['promotion', 'combination'],
      isActive: true,
      order: 2,
    },
  ]);

  const [newPromotion, setNewPromotion] = useState<Partial<Promotion>>({
    title: '',
    description: '',
    type: 'discount',
    value: 0,
    isPercentage: true,
    startDate: '',
    endDate: '',
    conditions: [],
    targetAudience: [],
    isActive: true,
    steps: [],
  });

  const [newFAQ, setNewFAQ] = useState<Partial<FAQ>>({
    question: '',
    answer: '',
    category: '',
    tags: [],
    isActive: true,
    order: 1,
  });

  const [newStep, setNewStep] = useState<Partial<StepInstruction>>({
    stepNumber: 1,
    title: '',
    description: '',
    estimatedTime: 0,
    isOptional: false,
  });

  const [showCreatePromotionForm, setShowCreatePromotionForm] = useState(false);
  const [showCreateFAQForm, setShowCreateFAQForm] = useState(false);
  const [selectedPromotion, setSelectedPromotion] = useState<Promotion | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const handleCreatePromotion = () => {
    if (newPromotion.title && newPromotion.description) {
      const promotion: Promotion = {
        id: Date.now().toString(),
        title: newPromotion.title,
        description: newPromotion.description,
        type: newPromotion.type || 'discount',
        value: newPromotion.value || 0,
        isPercentage: newPromotion.isPercentage || true,
        startDate: newPromotion.startDate || '',
        endDate: newPromotion.endDate || '',
        conditions: newPromotion.conditions || [],
        targetAudience: newPromotion.targetAudience || [],
        isActive: newPromotion.isActive || true,
        steps: newPromotion.steps || [],
      };
      setPromotions([...promotions, promotion]);
      setNewPromotion({
        title: '',
        description: '',
        type: 'discount',
        value: 0,
        isPercentage: true,
        startDate: '',
        endDate: '',
        conditions: [],
        targetAudience: [],
        isActive: true,
        steps: [],
      });
      setShowCreatePromotionForm(false);
    }
  };

  const handleCreateFAQ = () => {
    if (newFAQ.question && newFAQ.answer && newFAQ.category) {
      const faq: FAQ = {
        id: Date.now().toString(),
        question: newFAQ.question,
        answer: newFAQ.answer,
        category: newFAQ.category,
        tags: newFAQ.tags || [],
        isActive: newFAQ.isActive || true,
        order: newFAQ.order || 1,
      };
      setFaqs([...faqs, faq]);
      setNewFAQ({
        question: '',
        answer: '',
        category: '',
        tags: [],
        isActive: true,
        order: 1,
      });
      setShowCreateFAQForm(false);
    }
  };

  const handleAddStep = () => {
    if (newStep.title && newStep.description) {
      const step: StepInstruction = {
        id: Date.now().toString(),
        stepNumber: newStep.stepNumber || 1,
        title: newStep.title,
        description: newStep.description,
        image: newStep.image,
        videoUrl: newStep.videoUrl,
        estimatedTime: newStep.estimatedTime,
        isOptional: newStep.isOptional || false,
      };

      if (selectedPromotion) {
        const updatedPromotion = {
          ...selectedPromotion,
          steps: [...selectedPromotion.steps, step],
        };
        setPromotions(promotions.map(p => p.id === selectedPromotion.id ? updatedPromotion : p));
        setSelectedPromotion(updatedPromotion);
      }

      setNewStep({
        stepNumber: (selectedPromotion?.steps.length || 0) + 1,
        title: '',
        description: '',
        estimatedTime: 0,
        isOptional: false,
      });
    }
  };

  const getPromotionTypeColor = (type: string) => {
    switch (type) {
      case 'discount': return 'success';
      case 'bogo': return 'info';
      case 'free_item': return 'warning';
      case 'special_offer': return 'error';
      default: return 'default';
    }
  };

  const filteredFAQs = faqs.filter(faq => {
    const matchesSearch = !searchTerm ||
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = !selectedCategory || faq.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const faqCategories = Array.from(new Set(faqs.map(faq => faq.category)));

  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <Stack spacing={3}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="h4">Promotions Management</Typography>
          <Stack direction="row" spacing={2}>
            <Button
              variant="contained"
              startIcon={<Iconify icon="solar:gift-bold" />}
              onClick={() => setShowCreatePromotionForm(true)}
            >
              Add Promotion
            </Button>
            <Button
              variant="outlined"
              startIcon={<Iconify icon="solar:question-circle-bold" />}
              onClick={() => setShowCreateFAQForm(true)}
            >
              Add FAQ
            </Button>
          </Stack>
        </Stack>

        <Card>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
            <Tab label="Promotions" />
            <Tab label="FAQs" />
            <Tab label="Step Builder" />
          </Tabs>
        </Card>

        {activeTab === 0 && (
          <Stack spacing={2}>
            {promotions.map((promotion) => (
              <Card key={promotion.id}>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Box>
                      <Typography variant="h6">{promotion.title}</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        {promotion.description}
                      </Typography>
                      <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                        <Chip
                          label={promotion.type.toUpperCase()}
                          size="small"
                          color={getPromotionTypeColor(promotion.type)}
                        />
                        <Chip
                          label={`${promotion.value}${promotion.isPercentage ? '%' : '$'} ${promotion.isPercentage ? 'OFF' : 'OFF'}`}
                          size="small"
                          color="primary"
                        />
                        <Chip
                          label={promotion.isActive ? 'Active' : 'Inactive'}
                          size="small"
                          color={promotion.isActive ? 'success' : 'default'}
                        />
                      </Stack>
                      <Typography variant="body2">
                        Valid: {promotion.startDate} - {promotion.endDate}
                      </Typography>
                    </Box>
                    <Stack direction="row" spacing={1}>
                      <IconButton size="small">
                        <Iconify icon="solar:pen-bold" />
                      </IconButton>
                      <IconButton size="small" color="error">
                        <Iconify icon="solar:trash-bin-trash-bold" />
                      </IconButton>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        )}

        {activeTab === 1 && (
          <>
            {/* FAQ Search and Filter */}
            <Card>
              <CardContent>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Search FAQs"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      InputProps={{
                        startAdornment: <Iconify icon="solar:magnifer-linear" sx={{ mr: 1 }} />,
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <FormControl fullWidth>
                      <InputLabel>Category</InputLabel>
                      <Select
                        value={selectedCategory}
                        label="Category"
                        onChange={(e) => setSelectedCategory(e.target.value)}
                      >
                        <MenuItem value="">All Categories</MenuItem>
                        {faqCategories.map((category) => (
                          <MenuItem key={category} value={category}>
                            {category}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <Button
                      fullWidth
                      variant="outlined"
                      onClick={() => {
                        setSearchTerm('');
                        setSelectedCategory('');
                      }}
                    >
                      Clear
                    </Button>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* FAQ List */}
            <Stack spacing={1}>
              {filteredFAQs.map((faq) => (
                <Accordion key={faq.id}>
                  <AccordionSummary expandIcon={<Iconify icon="solar:alt-arrow-down-linear" />}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                      <Typography variant="subtitle1">{faq.question}</Typography>
                      <Chip label={faq.category} size="small" />
                      <Box sx={{ ml: 'auto' }}>
                        <IconButton size="small">
                          <Iconify icon="solar:pen-bold" />
                        </IconButton>
                        <IconButton size="small" color="error">
                          <Iconify icon="solar:trash-bin-trash-bold" />
                        </IconButton>
                      </Box>
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Typography variant="body2">{faq.answer}</Typography>
                    {faq.tags.length > 0 && (
                      <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                        {faq.tags.map((tag) => (
                          <Chip key={tag} label={tag} size="small" variant="outlined" />
                        ))}
                      </Stack>
                    )}
                  </AccordionDetails>
                </Accordion>
              ))}
            </Stack>
          </>
        )}

        {activeTab === 2 && (
          <>
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2 }}>Step-by-Step Instruction Builder</Typography>
                <FormControl fullWidth sx={{ mb: 2 }}>
                  <InputLabel>Select Promotion</InputLabel>
                  <Select
                    value={selectedPromotion?.id || ''}
                    label="Select Promotion"
                    onChange={(e) => {
                      const promotion = promotions.find(p => p.id === e.target.value);
                      setSelectedPromotion(promotion || null);
                    }}
                  >
                    {promotions.map((promotion) => (
                      <MenuItem key={promotion.id} value={promotion.id}>
                        {promotion.title}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </CardContent>
            </Card>

            {selectedPromotion && (
              <>
                <Card>
                  <CardContent>
                    <Typography variant="h6" sx={{ mb: 2 }}>Add New Step</Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="Step Title"
                          value={newStep.title}
                          onChange={(e) => setNewStep({ ...newStep, title: e.target.value })}
                        />
                      </Grid>
                      <Grid item xs={12} md={3}>
                        <TextField
                          fullWidth
                          label="Step Number"
                          type="number"
                          value={newStep.stepNumber}
                          onChange={(e) => setNewStep({ ...newStep, stepNumber: Number(e.target.value) })}
                        />
                      </Grid>
                      <Grid item xs={12} md={3}>
                        <TextField
                          fullWidth
                          label="Estimated Time (min)"
                          type="number"
                          value={newStep.estimatedTime}
                          onChange={(e) => setNewStep({ ...newStep, estimatedTime: Number(e.target.value) })}
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <TextField
                          fullWidth
                          multiline
                          rows={3}
                          label="Step Description"
                          value={newStep.description}
                          onChange={(e) => setNewStep({ ...newStep, description: e.target.value })}
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={newStep.isOptional}
                              onChange={(e) => setNewStep({ ...newStep, isOptional: e.target.checked })}
                            />
                          }
                          label="Optional Step"
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <Button
                          variant="contained"
                          onClick={handleAddStep}
                          startIcon={<Iconify icon="solar:add-circle-bold" />}
                        >
                          Add Step
                        </Button>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent>
                    <Typography variant="h6" sx={{ mb: 2 }}>Current Steps</Typography>
                    <Stepper orientation="vertical">
                      {selectedPromotion.steps.map((step, index) => (
                        <Step key={step.id} active>
                          <StepLabel>
                            {step.title}
                            {step.isOptional && (
                              <Chip label="Optional" size="small" sx={{ ml: 1 }} />
                            )}
                          </StepLabel>
                          <StepContent>
                            <Typography variant="body2" sx={{ mb: 1 }}>
                              {step.description}
                            </Typography>
                            {step.estimatedTime && (
                              <Typography variant="caption" color="text.secondary">
                                Estimated time: {step.estimatedTime} minutes
                              </Typography>
                            )}
                          </StepContent>
                        </Step>
                      ))}
                    </Stepper>
                  </CardContent>
                </Card>
              </>
            )}
          </>
        )}

        {/* Create Promotion Dialog */}
        <Dialog open={showCreatePromotionForm} onClose={() => setShowCreatePromotionForm(false)} maxWidth="md" fullWidth>
          <DialogTitle>Add New Promotion</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                fullWidth
                label="Promotion Title"
                value={newPromotion.title}
                onChange={(e) => setNewPromotion({ ...newPromotion, title: e.target.value })}
              />
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description"
                value={newPromotion.description}
                onChange={(e) => setNewPromotion({ ...newPromotion, description: e.target.value })}
              />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Type</InputLabel>
                    <Select
                      value={newPromotion.type}
                      label="Type"
                      onChange={(e) => setNewPromotion({ ...newPromotion, type: e.target.value as any })}
                    >
                      <MenuItem value="discount">Discount</MenuItem>
                      <MenuItem value="bogo">Buy One Get One</MenuItem>
                      <MenuItem value="free_item">Free Item</MenuItem>
                      <MenuItem value="special_offer">Special Offer</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Value"
                    type="number"
                    value={newPromotion.value}
                    onChange={(e) => setNewPromotion({ ...newPromotion, value: Number(e.target.value) })}
                  />
                </Grid>
              </Grid>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Start Date"
                    type="date"
                    value={newPromotion.startDate}
                    onChange={(e) => setNewPromotion({ ...newPromotion, startDate: e.target.value })}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="End Date"
                    type="date"
                    value={newPromotion.endDate}
                    onChange={(e) => setNewPromotion({ ...newPromotion, endDate: e.target.value })}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              </Grid>
              <FormControlLabel
                control={
                  <Switch
                    checked={newPromotion.isPercentage}
                    onChange={(e) => setNewPromotion({ ...newPromotion, isPercentage: e.target.checked })}
                  />
                }
                label="Percentage Discount"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={newPromotion.isActive}
                    onChange={(e) => setNewPromotion({ ...newPromotion, isActive: e.target.checked })}
                  />
                }
                label="Active"
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowCreatePromotionForm(false)}>Cancel</Button>
            <Button onClick={handleCreatePromotion} variant="contained">
              Create Promotion
            </Button>
          </DialogActions>
        </Dialog>

        {/* Create FAQ Dialog */}
        <Dialog open={showCreateFAQForm} onClose={() => setShowCreateFAQForm(false)} maxWidth="md" fullWidth>
          <DialogTitle>Add New FAQ</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                fullWidth
                label="Question"
                value={newFAQ.question}
                onChange={(e) => setNewFAQ({ ...newFAQ, question: e.target.value })}
              />
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Answer"
                value={newFAQ.answer}
                onChange={(e) => setNewFAQ({ ...newFAQ, answer: e.target.value })}
              />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Category"
                    value={newFAQ.category}
                    onChange={(e) => setNewFAQ({ ...newFAQ, category: e.target.value })}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Order"
                    type="number"
                    value={newFAQ.order}
                    onChange={(e) => setNewFAQ({ ...newFAQ, order: Number(e.target.value) })}
                  />
                </Grid>
              </Grid>
              <TextField
                fullWidth
                label="Tags (comma separated)"
                value={newFAQ.tags?.join(', ')}
                onChange={(e) => setNewFAQ({ ...newFAQ, tags: e.target.value.split(',').map(tag => tag.trim()) })}
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={newFAQ.isActive}
                    onChange={(e) => setNewFAQ({ ...newFAQ, isActive: e.target.checked })}
                  />
                }
                label="Active"
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowCreateFAQForm(false)}>Cancel</Button>
            <Button onClick={handleCreateFAQ} variant="contained">
              Create FAQ
            </Button>
          </DialogActions>
        </Dialog>
      </Stack>
    </Container>
  );
}
