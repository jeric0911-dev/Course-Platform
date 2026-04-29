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
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Grid from '@mui/material/Grid';
import Divider from '@mui/material/Divider';
import LinearProgress from '@mui/material/LinearProgress';


import Iconify from 'src/components/iconify';
import { useSettingsContext } from 'src/components/settings';

// ----------------------------------------------------------------------

interface ContentTemplate {
  id: string;
  name: string;
  description: string;
  category: 'menu' | 'promotion' | 'announcement' | 'social_media' | 'email';
  template: {
    title: string;
    content: string;
    variables: string[];
    format: 'html' | 'markdown' | 'plain_text';
  };
  isActive: boolean;
  usageCount: number;
}

interface AIGeneratedContent {
  id: string;
  prompt: string;
  generatedContent: string;
  type: 'description' | 'title' | 'marketing_copy' | 'social_media' | 'email';
  language: string;
  tone: 'professional' | 'casual' | 'friendly' | 'formal' | 'playful';
  targetAudience: string;
  wordCount: number;
  isApproved: boolean;
  tags: string[];
}

interface CardTemplate {
  id: string;
  name: string;
  description: string;
  type: 'promotion' | 'menu_item' | 'announcement' | 'custom';
  template: {
    layout: 'horizontal' | 'vertical' | 'square';
    elements: any;
    dimensions: { width: number; height: number };
    backgroundColor: string;
    textColor: string;
  };
  isActive: boolean;
}

export default function ContentGenerationView() {
  const settings = useSettingsContext();

  const [activeTab, setActiveTab] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);

  // Content Templates
  const [templates, setTemplates] = useState<ContentTemplate[]>([
    {
      id: '1',
      name: 'Menu Item Description',
      description: 'Template for creating engaging menu item descriptions',
      category: 'menu',
      template: {
        title: 'Delicious {item_name}',
        content: 'Experience our {item_name} - {description}. Made with {ingredients} and served {serving_style}. Perfect for {occasion}.',
        variables: ['item_name', 'description', 'ingredients', 'serving_style', 'occasion'],
        format: 'plain_text',
      },
      isActive: true,
      usageCount: 15,
    },
    {
      id: '2',
      name: 'Social Media Post',
      description: 'Template for social media marketing posts',
      category: 'social_media',
      template: {
        title: 'Check out our {promotion_name}!',
        content: '🎉 {promotion_description} Valid until {end_date}. Don\'t miss out! #restaurant #food #deals',
        variables: ['promotion_name', 'promotion_description', 'end_date'],
        format: 'plain_text',
      },
      isActive: true,
      usageCount: 8,
    },
  ]);

  // AI Generated Content
  const [aiContent, setAiContent] = useState<AIGeneratedContent[]>([
    {
      id: '1',
      prompt: 'Write a description for grilled salmon dish',
      generatedContent: 'Savor our perfectly grilled Atlantic salmon, seasoned with fresh herbs and served with seasonal vegetables. A healthy and delicious choice that will satisfy your cravings.',
      type: 'description',
      language: 'en',
      tone: 'professional',
      targetAudience: 'health-conscious diners',
      wordCount: 28,
      isApproved: true,
      tags: ['seafood', 'healthy', 'grilled'],
    },
  ]);

  // Card Templates
  const [cardTemplates, setCardTemplates] = useState<CardTemplate[]>([
    {
      id: '1',
      name: 'Promotion Card',
      description: 'Eye-catching promotion card template',
      type: 'promotion',
      template: {
        layout: 'horizontal',
        elements: {
          title: { enabled: true, position: { x: 20, y: 20 }, style: { fontSize: 24, fontWeight: 'bold' } },
          description: { enabled: true, position: { x: 20, y: 60 }, style: { fontSize: 14 } },
          image: { enabled: true, position: { x: 200, y: 20 }, style: { width: 150, height: 100 } },
          price: { enabled: true, position: { x: 20, y: 100 }, style: { fontSize: 18, color: '#ff6b35' } },
          button: { enabled: true, position: { x: 20, y: 130 }, style: { backgroundColor: '#ff6b35', color: 'white' } },
        },
        dimensions: { width: 400, height: 200 },
        backgroundColor: '#ffffff',
        textColor: '#333333',
      },
      isActive: true,
    },
  ]);

  const [newTemplate, setNewTemplate] = useState<Partial<ContentTemplate>>({
    name: '',
    description: '',
    category: 'menu',
    template: {
      title: '',
      content: '',
      variables: [],
      format: 'plain_text',
    },
    isActive: true,
  });

  const [aiPrompt, setAiPrompt] = useState({
    prompt: '',
    type: 'description' as const,
    tone: 'professional' as const,
    targetAudience: '',
    language: 'en',
  });

  const [newCardTemplate, setNewCardTemplate] = useState<Partial<CardTemplate>>({
    name: '',
    description: '',
    type: 'promotion',
    template: {
      layout: 'horizontal',
      elements: {
        title: { enabled: true, position: { x: 0, y: 0 }, style: {} },
        description: { enabled: true, position: { x: 0, y: 0 }, style: {} },
        image: { enabled: true, position: { x: 0, y: 0 }, style: {} },
        price: { enabled: false, position: { x: 0, y: 0 }, style: {} },
        button: { enabled: false, position: { x: 0, y: 0 }, style: {} },
      },
      dimensions: { width: 400, height: 300 },
      backgroundColor: '#ffffff',
      textColor: '#000000',
    },
    isActive: true,
  });

  const [showCreateTemplateForm, setShowCreateTemplateForm] = useState(false);
  const [showAIGenerator, setShowAIGenerator] = useState(false);
  const [showCardDesigner, setShowCardDesigner] = useState(false);

  const handleCreateTemplate = () => {
    if (newTemplate.name && newTemplate.description && newTemplate.template?.content) {
      const template: ContentTemplate = {
        id: Date.now().toString(),
        name: newTemplate.name,
        description: newTemplate.description,
        category: newTemplate.category || 'menu',
        template: {
          title: newTemplate.template.title || '',
          content: newTemplate.template.content,
          variables: newTemplate.template.variables || [],
          format: newTemplate.template.format || 'plain_text',
        },
        isActive: newTemplate.isActive || true,
        usageCount: 0,
      };
      setTemplates([...templates, template]);
      setNewTemplate({
        name: '',
        description: '',
        category: 'menu',
        template: {
          title: '',
          content: '',
          variables: [],
          format: 'plain_text',
        },
        isActive: true,
      });
      setShowCreateTemplateForm(false);
    }
  };

  const handleGenerateAIContent = async () => {
    if (!aiPrompt.prompt || !aiPrompt.targetAudience) return;

    setIsGenerating(true);
    setGenerationProgress(0);

    // Simulate AI generation process
    const interval = setInterval(() => {
      setGenerationProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsGenerating(false);

          // Add generated content
          const generatedContent: AIGeneratedContent = {
            id: Date.now().toString(),
            prompt: aiPrompt.prompt,
            generatedContent: `Generated content for: "${aiPrompt.prompt}". This is a ${aiPrompt.tone} ${aiPrompt.type} targeting ${aiPrompt.targetAudience}.`,
            type: aiPrompt.type,
            language: aiPrompt.language,
            tone: aiPrompt.tone,
            targetAudience: aiPrompt.targetAudience,
            wordCount: aiPrompt.prompt.split(' ').length + 20,
            isApproved: false,
            tags: [],
          };
          setAiContent([...aiContent, generatedContent]);
          setAiPrompt({
            prompt: '',
            type: 'description',
            tone: 'professional',
            targetAudience: '',
            language: 'en',
          });
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const handleCreateCardTemplate = () => {
    if (newCardTemplate.name && newCardTemplate.description) {
      const template: CardTemplate = {
        id: Date.now().toString(),
        name: newCardTemplate.name,
        description: newCardTemplate.description,
        type: newCardTemplate.type || 'promotion',
        template: newCardTemplate.template || {
          layout: 'horizontal',
          elements: {
            title: { enabled: true, position: { x: 0, y: 0 }, style: {} },
            description: { enabled: true, position: { x: 0, y: 0 }, style: {} },
            image: { enabled: true, position: { x: 0, y: 0 }, style: {} },
            price: { enabled: false, position: { x: 0, y: 0 }, style: {} },
            button: { enabled: false, position: { x: 0, y: 0 }, style: {} },
          },
          dimensions: { width: 400, height: 300 },
          backgroundColor: '#ffffff',
          textColor: '#000000',
        },
        isActive: newCardTemplate.isActive || true,
      };
      setCardTemplates([...cardTemplates, template]);
      setNewCardTemplate({
        name: '',
        description: '',
        type: 'promotion',
        template: {
          layout: 'horizontal',
          elements: {
            title: { enabled: true, position: { x: 0, y: 0 }, style: {} },
            description: { enabled: true, position: { x: 0, y: 0 }, style: {} },
            image: { enabled: true, position: { x: 0, y: 0 }, style: {} },
            price: { enabled: false, position: { x: 0, y: 0 }, style: {} },
            button: { enabled: false, position: { x: 0, y: 0 }, style: {} },
          },
          dimensions: { width: 400, height: 300 },
          backgroundColor: '#ffffff',
          textColor: '#000000',
        },
        isActive: true,
      });
      setShowCardDesigner(false);
    }
  };

  const handleApproveContent = (id: string) => {
    setAiContent(aiContent.map(content =>
      content.id === id ? { ...content, isApproved: true } : content
    ));
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'menu': return 'primary';
      case 'promotion': return 'success';
      case 'announcement': return 'warning';
      case 'social_media': return 'info';
      case 'email': return 'error';
      default: return 'default';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'description': return 'primary';
      case 'title': return 'success';
      case 'marketing_copy': return 'warning';
      case 'social_media': return 'info';
      case 'email': return 'error';
      default: return 'default';
    }
  };

  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <Stack spacing={3}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="h4">Content Generation Tools</Typography>
          <Stack direction="row" spacing={2}>
            <Button
              variant="contained"
              startIcon={<Iconify icon="solar:document-add-bold" />}
              onClick={() => setShowCreateTemplateForm(true)}
            >
              Create Template
            </Button>
            <Button
              variant="outlined"
              startIcon={<Iconify icon="solar:magic-stick-bold" />}
              onClick={() => setShowAIGenerator(true)}
            >
              AI Generator
            </Button>
            <Button
              variant="outlined"
              startIcon={<Iconify icon="solar:gallery-bold" />}
              onClick={() => setShowCardDesigner(true)}
            >
              Card Designer
            </Button>
            <Button
              variant="outlined"
              startIcon={<Iconify icon="solar:import-bold" />}
              disabled
            >
              Bulk Import (Coming Soon)
            </Button>
          </Stack>
        </Stack>

        <Card>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
            <Tab label="Content Templates" />
            <Tab label="AI Generated Content" />
            <Tab label="Card Templates" />
            <Tab label="Bulk Operations" />
          </Tabs>
        </Card>

        {activeTab === 0 && (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Template Name</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell>Format</TableCell>
                  <TableCell>Usage Count</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {templates.map((template) => (
                  <TableRow key={template.id}>
                    <TableCell>
                      <Box>
                        <Typography variant="subtitle2">{template.name}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {template.description}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={template.category}
                        size="small"
                        color={getCategoryColor(template.category)}
                      />
                    </TableCell>
                    <TableCell>{template.template.format}</TableCell>
                    <TableCell>{template.usageCount}</TableCell>
                    <TableCell>
                      <Chip
                        label={template.isActive ? 'Active' : 'Inactive'}
                        size="small"
                        color={template.isActive ? 'success' : 'default'}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={1} justifyContent="flex-end">
                        <IconButton size="small">
                          <Iconify icon="solar:eye-bold" />
                        </IconButton>
                        <IconButton size="small">
                          <Iconify icon="solar:pen-bold" />
                        </IconButton>
                        <IconButton size="small" color="error">
                          <Iconify icon="solar:trash-bin-trash-bold" />
                        </IconButton>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {activeTab === 1 && (
          <Stack spacing={2}>
            {aiContent.map((content) => (
              <Card key={content.id}>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" sx={{ mb: 1 }}>
                        {content.prompt}
                      </Typography>
                      <Typography variant="body2" sx={{ mb: 2 }}>
                        {content.generatedContent}
                      </Typography>
                      <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                        <Chip
                          label={content.type}
                          size="small"
                          color={getTypeColor(content.type)}
                        />
                        <Chip
                          label={content.tone}
                          size="small"
                          variant="outlined"
                        />
                        <Chip
                          label={`${content.wordCount} words`}
                          size="small"
                          variant="outlined"
                        />
                        <Chip
                          label={content.isApproved ? 'Approved' : 'Pending'}
                          size="small"
                          color={content.isApproved ? 'success' : 'warning'}
                        />
                      </Stack>
                      <Typography variant="caption" color="text.secondary">
                        Target: {content.targetAudience} | Language: {content.language}
                      </Typography>
                    </Box>
                    <Stack direction="row" spacing={1}>
                      {!content.isApproved && (
                        <Button
                          size="small"
                          variant="contained"
                          onClick={() => handleApproveContent(content.id)}
                        >
                          Approve
                        </Button>
                      )}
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

        {activeTab === 2 && (
          <Grid container spacing={2}>
            {cardTemplates.map((template) => (
              <Grid item xs={12} md={6} lg={4} key={template.id}>
                <Card>
                  <CardContent>
                    <Box
                      sx={{
                        width: '100%',
                        height: 200,
                        backgroundColor: template.template.backgroundColor,
                        border: '1px solid #ddd',
                        borderRadius: 1,
                        position: 'relative',
                        mb: 2,
                      }}
                    >
                      {/* Preview of card template */}
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 20,
                          left: 20,
                          color: template.template.textColor,
                          fontSize: 16,
                          fontWeight: 'bold',
                        }}
                      >
                        Sample Title
                      </Box>
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 50,
                          left: 20,
                          color: template.template.textColor,
                          fontSize: 12,
                        }}
                      >
                        Sample description text
                      </Box>
                    </Box>
                    <Typography variant="h6">{template.name}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      {template.description}
                    </Typography>
                    <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                      <Chip label={template.type} size="small" />
                      <Chip label={template.template.layout} size="small" variant="outlined" />
                    </Stack>
                    <Stack direction="row" spacing={1}>
                      <IconButton size="small">
                        <Iconify icon="solar:eye-bold" />
                      </IconButton>
                      <IconButton size="small">
                        <Iconify icon="solar:pen-bold" />
                      </IconButton>
                      <IconButton size="small" color="error">
                        <Iconify icon="solar:trash-bin-trash-bold" />
                      </IconButton>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}

        {activeTab === 3 && (
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Bulk Operations</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" sx={{ mb: 1 }}>Import Templates</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Import multiple content templates from a CSV or JSON file
                      </Typography>
                      <Button variant="outlined" startIcon={<Iconify icon="solar:import-bold" />}>
                        Import Templates
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" sx={{ mb: 1 }}>Export Templates</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Export all templates to CSV or JSON format
                      </Typography>
                      <Button variant="outlined" startIcon={<Iconify icon="solar:export-bold" />}>
                        Export Templates
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" sx={{ mb: 1 }}>Import Card Templates</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Import multiple card templates from a file
                      </Typography>
                      <Button variant="outlined" startIcon={<Iconify icon="solar:import-bold" />}>
                        Import Cards
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Card variant="outlined">
                    <CardContent>
                      <Typography variant="h6" sx={{ mb: 1 }}>Export Card Templates</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Export all card templates to a file
                      </Typography>
                      <Button variant="outlined" startIcon={<Iconify icon="solar:export-bold" />}>
                        Export Cards
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        )}

        {/* Create Template Dialog */}
        <Dialog open={showCreateTemplateForm} onClose={() => setShowCreateTemplateForm(false)} maxWidth="md" fullWidth>
          <DialogTitle>Create Content Template</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                fullWidth
                label="Template Name"
                value={newTemplate.name}
                onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
              />
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Description"
                value={newTemplate.description}
                onChange={(e) => setNewTemplate({ ...newTemplate, description: e.target.value })}
              />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Category</InputLabel>
                    <Select
                      value={newTemplate.category}
                      label="Category"
                      onChange={(e) => setNewTemplate({ ...newTemplate, category: e.target.value as any })}
                    >
                      <MenuItem value="menu">Menu</MenuItem>
                      <MenuItem value="promotion">Promotion</MenuItem>
                      <MenuItem value="announcement">Announcement</MenuItem>
                      <MenuItem value="social_media">Social Media</MenuItem>
                      <MenuItem value="email">Email</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Format</InputLabel>
                    <Select
                      value={newTemplate.template?.format}
                      label="Format"
                      onChange={(e) => setNewTemplate({
                        ...newTemplate,
                        template: { ...newTemplate.template!, format: e.target.value as any }
                      })}
                    >
                      <MenuItem value="plain_text">Plain Text</MenuItem>
                      <MenuItem value="html">HTML</MenuItem>
                      <MenuItem value="markdown">Markdown</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
              <TextField
                fullWidth
                label="Template Title"
                value={newTemplate.template?.title}
                onChange={(e) => setNewTemplate({
                  ...newTemplate,
                  template: { ...newTemplate.template!, title: e.target.value }
                })}
              />
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Template Content"
                value={newTemplate.template?.content}
                onChange={(e) => setNewTemplate({
                  ...newTemplate,
                  template: { ...newTemplate.template!, content: e.target.value }
                })}
                placeholder="Use {variable_name} for dynamic content"
              />
              <TextField
                fullWidth
                label="Variables (comma separated)"
                value={newTemplate.template?.variables?.join(', ')}
                onChange={(e) => setNewTemplate({
                  ...newTemplate,
                  template: {
                    ...newTemplate.template!,
                    variables: e.target.value.split(',').map(v => v.trim())
                  }
                })}
                placeholder="e.g., item_name, price, description"
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowCreateTemplateForm(false)}>Cancel</Button>
            <Button onClick={handleCreateTemplate} variant="contained">
              Create Template
            </Button>
          </DialogActions>
        </Dialog>

        {/* AI Generator Dialog */}
        <Dialog open={showAIGenerator} onClose={() => setShowAIGenerator(false)} maxWidth="md" fullWidth>
          <DialogTitle>AI Content Generator</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Prompt"
                value={aiPrompt.prompt}
                onChange={(e) => setAiPrompt({ ...aiPrompt, prompt: e.target.value })}
                placeholder="Describe what content you want to generate..."
              />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Content Type</InputLabel>
                    <Select
                      value={aiPrompt.type}
                      label="Content Type"
                      onChange={(e) => setAiPrompt({ ...aiPrompt, type: e.target.value as any })}
                    >
                      <MenuItem value="description">Description</MenuItem>
                      <MenuItem value="title">Title</MenuItem>
                      <MenuItem value="marketing_copy">Marketing Copy</MenuItem>
                      <MenuItem value="social_media">Social Media</MenuItem>
                      <MenuItem value="email">Email</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Tone</InputLabel>
                    <Select
                      value={aiPrompt.tone}
                      label="Tone"
                      onChange={(e) => setAiPrompt({ ...aiPrompt, tone: e.target.value as any })}
                    >
                      <MenuItem value="professional">Professional</MenuItem>
                      <MenuItem value="casual">Casual</MenuItem>
                      <MenuItem value="friendly">Friendly</MenuItem>
                      <MenuItem value="formal">Formal</MenuItem>
                      <MenuItem value="playful">Playful</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
              <TextField
                fullWidth
                label="Target Audience"
                value={aiPrompt.targetAudience}
                onChange={(e) => setAiPrompt({ ...aiPrompt, targetAudience: e.target.value })}
                placeholder="e.g., health-conscious diners, families, young professionals"
              />
              {isGenerating && (
                <Box>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    Generating content... {generationProgress}%
                  </Typography>
                  <LinearProgress variant="determinate" value={generationProgress} />
                </Box>
              )}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowAIGenerator(false)}>Cancel</Button>
            <Button
              onClick={handleGenerateAIContent}
              variant="contained"
              disabled={isGenerating || !aiPrompt.prompt || !aiPrompt.targetAudience}
            >
              {isGenerating ? 'Generating...' : 'Generate Content'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Card Designer Dialog */}
        <Dialog open={showCardDesigner} onClose={() => setShowCardDesigner(false)} maxWidth="lg" fullWidth>
          <DialogTitle>Card Template Designer</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                fullWidth
                label="Template Name"
                value={newCardTemplate.name}
                onChange={(e) => setNewCardTemplate({ ...newCardTemplate, name: e.target.value })}
              />
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Description"
                value={newCardTemplate.description}
                onChange={(e) => setNewCardTemplate({ ...newCardTemplate, description: e.target.value })}
              />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Card Type</InputLabel>
                    <Select
                      value={newCardTemplate.type}
                      label="Card Type"
                      onChange={(e) => setNewCardTemplate({ ...newCardTemplate, type: e.target.value as any })}
                    >
                      <MenuItem value="promotion">Promotion</MenuItem>
                      <MenuItem value="menu_item">Menu Item</MenuItem>
                      <MenuItem value="announcement">Announcement</MenuItem>
                      <MenuItem value="custom">Custom</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Layout</InputLabel>
                    <Select
                      value={newCardTemplate.template?.layout}
                      label="Layout"
                      onChange={(e) => setNewCardTemplate({
                        ...newCardTemplate,
                        template: { ...newCardTemplate.template!, layout: e.target.value as any }
                      })}
                    >
                      <MenuItem value="horizontal">Horizontal</MenuItem>
                      <MenuItem value="vertical">Vertical</MenuItem>
                      <MenuItem value="square">Square</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
              <Divider />
              <Typography variant="h6">Card Preview</Typography>
              <Box
                sx={{
                  width: '100%',
                  height: 300,
                  backgroundColor: newCardTemplate.template?.backgroundColor || '#ffffff',
                  border: '1px solid #ddd',
                  borderRadius: 1,
                  position: 'relative',
                }}
              >
                {/* Preview elements would be rendered here */}
                <Typography variant="body2" sx={{ p: 2 }}>
                  Card preview will be shown here
                </Typography>
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowCardDesigner(false)}>Cancel</Button>
            <Button onClick={handleCreateCardTemplate} variant="contained">
              Create Template
            </Button>
          </DialogActions>
        </Dialog>
      </Stack>
    </Container>
  );
}
