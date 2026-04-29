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
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';


import Iconify from 'src/components/iconify';
import { useSettingsContext } from 'src/components/settings';

// ----------------------------------------------------------------------

interface MenuItemType {
  id: string;
  title: string;
  description: string;
  price?: number;
  category: string;
  tags: string[];
  image?: string;
  isAvailable: boolean;
  allergens?: string[];
  nutritionalInfo?: {
    calories?: number;
    protein?: number;
    carbs?: number;
    fat?: number;
  };
  preparationTime?: number;
}

interface MenuCategory {
  id: string;
  name: string;
  description?: string;
  order: number;
  isActive: boolean;
}

export default function MenuManagementView() {
  const settings = useSettingsContext();

  const [activeTab, setActiveTab] = useState(0);
  const [menuItems, setMenuItems] = useState<MenuItemType[]>([
    {
      id: '1',
      title: 'Grilled Salmon',
      description: 'Fresh Atlantic salmon grilled to perfection with herbs',
      price: 24.99,
      category: 'Main Course',
      tags: ['seafood', 'healthy', 'grilled'],
      isAvailable: true,
      allergens: ['fish'],
      nutritionalInfo: {
        calories: 350,
        protein: 35,
        carbs: 5,
        fat: 20,
      },
      preparationTime: 15,
    },
    {
      id: '2',
      title: 'Caesar Salad',
      description: 'Crisp romaine lettuce with parmesan cheese and croutons',
      price: 12.99,
      category: 'Salads',
      tags: ['vegetarian', 'fresh', 'classic'],
      isAvailable: true,
      allergens: ['dairy', 'gluten'],
      nutritionalInfo: {
        calories: 280,
        protein: 12,
        carbs: 15,
        fat: 20,
      },
      preparationTime: 10,
    },
  ]);

  const [categories, setCategories] = useState<MenuCategory[]>([
    { id: '1', name: 'Appetizers', description: 'Start your meal right', order: 1, isActive: true },
    { id: '2', name: 'Main Course', description: 'Our signature dishes', order: 2, isActive: true },
    { id: '3', name: 'Salads', description: 'Fresh and healthy options', order: 3, isActive: true },
    { id: '4', name: 'Desserts', description: 'Sweet endings', order: 4, isActive: true },
  ]);

  const [newItem, setNewItem] = useState<Partial<MenuItemType>>({
    title: '',
    description: '',
    price: 0,
    category: '',
    tags: [],
    isAvailable: true,
    allergens: [],
    preparationTime: 0,
  });

  const [newCategory, setNewCategory] = useState<Partial<MenuCategory>>({
    name: '',
    description: '',
    order: 1,
    isActive: true,
  });

  const [showCreateItemForm, setShowCreateItemForm] = useState(false);
  const [showCreateCategoryForm, setShowCreateCategoryForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });

  const handleCreateItem = () => {
    if (newItem.title && newItem.description && newItem.category) {
      const item: MenuItemType = {
        id: Date.now().toString(),
        title: newItem.title,
        description: newItem.description,
        price: newItem.price,
        category: newItem.category,
        tags: newItem.tags || [],
        isAvailable: newItem.isAvailable || true,
        allergens: newItem.allergens || [],
        nutritionalInfo: newItem.nutritionalInfo,
        preparationTime: newItem.preparationTime,
      };
      setMenuItems([...menuItems, item]);
      setNewItem({
        title: '',
        description: '',
        price: 0,
        category: '',
        tags: [],
        isAvailable: true,
        allergens: [],
        preparationTime: 0,
      });
      setShowCreateItemForm(false);
    }
  };

  const handleCreateCategory = () => {
    if (newCategory.name) {
      const category: MenuCategory = {
        id: Date.now().toString(),
        name: newCategory.name,
        description: newCategory.description,
        order: newCategory.order || 1,
        isActive: newCategory.isActive || true,
      };
      setCategories([...categories, category]);
      setNewCategory({
        name: '',
        description: '',
        order: 1,
        isActive: true,
      });
      setShowCreateCategoryForm(false);
    }
  };

  const handleToggleAvailability = (itemId: string) => {
    setMenuItems(menuItems.map(item =>
      item.id === itemId ? { ...item, isAvailable: !item.isAvailable } : item
    ));
  };

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = !searchTerm ||
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = !selectedCategory || item.category === selectedCategory;

    const matchesPrice = (!priceRange.min || (item.price || 0) >= Number(priceRange.min)) &&
      (!priceRange.max || (item.price || 0) <= Number(priceRange.max));

    return matchesSearch && matchesCategory && matchesPrice;
  });

  const getAvailabilityColor = (isAvailable: boolean) => isAvailable ? 'success' : 'default';

  return (
    <Container maxWidth={settings.themeStretch ? false : 'xl'}>
      <Stack spacing={3}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="h4">Menu Management</Typography>
          <Stack direction="row" spacing={2}>
            <Button
              variant="contained"
              startIcon={<Iconify icon="solar:add-circle-bold" />}
              onClick={() => setShowCreateItemForm(true)}
            >
              Add Menu Item
            </Button>
            <Button
              variant="outlined"
              startIcon={<Iconify icon="solar:category-bold" />}
              onClick={() => setShowCreateCategoryForm(true)}
            >
              Add Category
            </Button>
          </Stack>
        </Stack>

        <Card>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
            <Tab label="Menu Items" />
            <Tab label="Categories" />
          </Tabs>
        </Card>

        {activeTab === 0 && (
          <>
            {/* Search and Filter Controls */}
            <Card>
              <CardContent>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <TextField
                      fullWidth
                      label="Search items"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      InputProps={{
                        startAdornment: <Iconify icon="solar:magnifer-linear" sx={{ mr: 1 }} />,
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <FormControl fullWidth>
                      <InputLabel>Category</InputLabel>
                      <Select
                        value={selectedCategory}
                        label="Category"
                        onChange={(e) => setSelectedCategory(e.target.value)}
                      >
                        <MenuItem value="">All Categories</MenuItem>
                        {categories.map((category) => (
                          <MenuItem key={category.id} value={category.name}>
                            {category.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth
                      label="Min Price"
                      type="number"
                      value={priceRange.min}
                      onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth
                      label="Max Price"
                      type="number"
                      value={priceRange.max}
                      onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                    />
                  </Grid>
                  <Grid item xs={12} md={1}>
                    <Button
                      fullWidth
                      variant="outlined"
                      onClick={() => {
                        setSearchTerm('');
                        setSelectedCategory('');
                        setPriceRange({ min: '', max: '' });
                      }}
                    >
                      Clear
                    </Button>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Menu Items Table */}
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Item</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Price</TableCell>
                    <TableCell>Tags</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Prep Time</TableCell>
                    <TableCell align="right">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <Box>
                          <Typography variant="subtitle2">{item.title}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {item.description}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{item.category}</TableCell>
                      <TableCell>${item.price?.toFixed(2)}</TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1} flexWrap="wrap">
                          {item.tags.map((tag) => (
                            <Chip key={tag} label={tag} size="small" />
                          ))}
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={item.isAvailable ? 'Available' : 'Unavailable'}
                          size="small"
                          color={getAvailabilityColor(item.isAvailable)}
                        />
                      </TableCell>
                      <TableCell>{item.preparationTime} min</TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          <FormControlLabel
                            control={
                              <Switch
                                checked={item.isAvailable}
                                onChange={() => handleToggleAvailability(item.id)}
                                size="small"
                              />
                            }
                            label=""
                          />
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
          </>
        )}

        {activeTab === 1 && (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Order</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {categories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell>{category.name}</TableCell>
                    <TableCell>{category.description}</TableCell>
                    <TableCell>{category.order}</TableCell>
                    <TableCell>
                      <Chip
                        label={category.isActive ? 'Active' : 'Inactive'}
                        size="small"
                        color={category.isActive ? 'success' : 'default'}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={1} justifyContent="flex-end">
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

        {/* Create Item Dialog */}
        <Dialog open={showCreateItemForm} onClose={() => setShowCreateItemForm(false)} maxWidth="md" fullWidth>
          <DialogTitle>Add New Menu Item</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                fullWidth
                label="Item Title"
                value={newItem.title}
                onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
              />
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description"
                value={newItem.description}
                onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
              />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Price"
                    type="number"
                    value={newItem.price}
                    onChange={(e) => setNewItem({ ...newItem, price: Number(e.target.value) })}
                  />
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Category</InputLabel>
                    <Select
                      value={newItem.category}
                      label="Category"
                      onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                    >
                      {categories.map((category) => (
                        <MenuItem key={category.id} value={category.name}>
                          {category.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
              <TextField
                fullWidth
                label="Tags (comma separated)"
                value={newItem.tags?.join(', ')}
                onChange={(e) => setNewItem({ ...newItem, tags: e.target.value.split(',').map(tag => tag.trim()) })}
              />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Preparation Time (minutes)"
                    type="number"
                    value={newItem.preparationTime}
                    onChange={(e) => setNewItem({ ...newItem, preparationTime: Number(e.target.value) })}
                  />
                </Grid>
                <Grid item xs={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={newItem.isAvailable}
                        onChange={(e) => setNewItem({ ...newItem, isAvailable: e.target.checked })}
                      />
                    }
                    label="Available"
                  />
                </Grid>
              </Grid>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowCreateItemForm(false)}>Cancel</Button>
            <Button onClick={handleCreateItem} variant="contained">
              Create Item
            </Button>
          </DialogActions>
        </Dialog>

        {/* Create Category Dialog */}
        <Dialog open={showCreateCategoryForm} onClose={() => setShowCreateCategoryForm(false)}>
          <DialogTitle>Add New Category</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                fullWidth
                label="Category Name"
                value={newCategory.name}
                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
              />
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Description"
                value={newCategory.description}
                onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
              />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Order"
                    type="number"
                    value={newCategory.order}
                    onChange={(e) => setNewCategory({ ...newCategory, order: Number(e.target.value) })}
                  />
                </Grid>
                <Grid item xs={6}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={newCategory.isActive}
                        onChange={(e) => setNewCategory({ ...newCategory, isActive: e.target.checked })}
                      />
                    }
                    label="Active"
                  />
                </Grid>
              </Grid>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowCreateCategoryForm(false)}>Cancel</Button>
            <Button onClick={handleCreateCategory} variant="contained">
              Create Category
            </Button>
          </DialogActions>
        </Dialog>
      </Stack>
    </Container>
  );
}
