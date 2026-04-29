import { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import Tooltip from '@mui/material/Tooltip';
import TableRow from '@mui/material/TableRow';
import Checkbox from '@mui/material/Checkbox';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import InputAdornment from '@mui/material/InputAdornment';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';

import { useTranslate } from 'src/locales';

import Iconify from 'src/components/iconify';
import Scrollbar from 'src/components/scrollbar';

// ----------------------------------------------------------------------

interface ResultData {
  id: number;
  subdivision: string;
  branch: string;
  user: string;
  well: string;
  lesson: string;
  status: 'In process' | 'Failed' | 'Completed';
  grade: number;
  startTime: string;
  endTime: string;
}

export default function ResultsView() {
  const { t } = useTranslate();

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [selected, setSelected] = useState<readonly number[]>([]);

  const [results] = useState<ResultData[]>([
    {
      id: 1,
      subdivision: '1. Central Office',
      branch: '1. Marketing Department',
      user: 'Ştacu Vadim',
      well: 'Waiter training',
      lesson: 'Who is a waiter?',
      status: 'In process',
      grade: 0,
      startTime: '2025-09-17 10:32:40',
      endTime: '',
    },
    {
      id: 2,
      subdivision: '1. Central Office',
      branch: '1. Marketing Department',
      user: 'Ştacu Vadim',
      well: 'Restaurant Menu Salad June 2023 For waiters',
      lesson: 'Salads',
      status: 'In process',
      grade: 0,
      startTime: '2025-09-17 10:08:55',
      endTime: '',
    },
    {
      id: 3,
      subdivision: '1. Central Office',
      branch: '1. Marketing Department',
      user: 'Ştacu Vadim',
      well: 'Tableware catalog "Salat" 11/21/2022',
      lesson: 'Dishes',
      status: 'In process',
      grade: 0,
      startTime: '2025-09-17 09:52:41',
      endTime: '',
    },
    {
      id: 4,
      subdivision: '1. Central Office',
      branch: '1. Marketing Department',
      user: 'Ştacu Vadim',
      well: 'Tableware catalog "Salat" 11/21/2022',
      lesson: 'Dishes',
      status: 'Failed',
      grade: 5.00,
      startTime: '2025-09-16 16:19:07',
      endTime: '2025-09-16 16:19:29',
    },
    {
      id: 5,
      subdivision: '1. Central Office',
      branch: '1. Marketing Department',
      user: 'Ştacu Vadim',
      well: 'Waiter training',
      lesson: 'Sales methods',
      status: 'In process',
      grade: 0,
      startTime: '2025-09-11 17:33:00',
      endTime: '',
    },
    {
      id: 6,
      subdivision: '1. Central Office',
      branch: '1. Marketing Department',
      user: 'Ştacu Vadim',
      well: 'Working with the learning platform',
      lesson: 'Training video on working with the training platform',
      status: 'Failed',
      grade: 5.00,
      startTime: '2025-08-28 06:54:35',
      endTime: '2025-08-28 06:54:52',
    },
    {
      id: 7,
      subdivision: '1. Central Office',
      branch: '1. Marketing Department',
      user: 'Ştacu Vadim',
      well: 'Waiter training',
      lesson: 'Who is a waiter?',
      status: 'Failed',
      grade: 8.00,
      startTime: '2025-08-19 13:54:05',
      endTime: '2025-08-19 13:55:24',
    },
    {
      id: 8,
      subdivision: '1. Central Office',
      branch: '1. Marketing Department',
      user: 'Ştacu Vadim',
      well: 'Waiter training',
      lesson: 'Who is a waiter?',
      status: 'Failed',
      grade: 5.00,
      startTime: '2025-08-19 13:45:17',
      endTime: '2025-08-19 13:46:55',
    },
  ]);

  const filteredResults = results.filter((result) =>
    result.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
    result.well.toLowerCase().includes(searchTerm.toLowerCase()) ||
    result.lesson.toLowerCase().includes(searchTerm.toLowerCase()) ||
    result.subdivision.toLowerCase().includes(searchTerm.toLowerCase()) ||
    result.branch.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectAllClick = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const newSelected = filteredResults.map((n) => n.id);
      setSelected(newSelected);
      return;
    }
    setSelected([]);
  };

  const handleClick = (event: React.MouseEvent<unknown>, id: number) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected: readonly number[] = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1)
      );
    }
    setSelected(newSelected);
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'In process':
        return 'warning';
      case 'Failed':
        return 'error';
      case 'Completed':
        return 'success';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'In process':
        return t('in_process');
      case 'Failed':
        return t('failed');
      case 'Completed':
        return t('completed');
      default:
        return status;
    }
  };

  const isSelected = (id: number) => selected.indexOf(id) !== -1;

  const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - filteredResults.length) : 0;

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 5 }}>
        {t('results')}
      </Typography>

      <Card>
        <Box sx={{ p: 2 }}>
          <TextField
            fullWidth
            placeholder={t('search')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
                </InputAdornment>
              ),
            }}
            sx={{ maxWidth: 400 }}
          />
        </Box>

        <Scrollbar>
          <TableContainer sx={{ overflow: 'unset' }}>
            <Table sx={{ minWidth: 800 }}>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      indeterminate={selected.length > 0 && selected.length < filteredResults.length}
                      checked={filteredResults.length > 0 && selected.length === filteredResults.length}
                      onChange={handleSelectAllClick}
                    />
                  </TableCell>
                  <TableCell>{t('subdivision')}</TableCell>
                  <TableCell>{t('branch')}</TableCell>
                  <TableCell>{t('user')}</TableCell>
                  <TableCell>{t('well')}</TableCell>
                  <TableCell>{t('lesson')}</TableCell>
                  <TableCell>{t('status')}</TableCell>
                  <TableCell>{t('grade')}</TableCell>
                  <TableCell>{t('the_beginning')}</TableCell>
                  <TableCell>{t('end')}</TableCell>
                  <TableCell>{t('story')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredResults
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((row) => {
                    const isItemSelected = isSelected(row.id);
                    return (
                      <TableRow
                        hover
                        key={row.id}
                        tabIndex={-1}
                        role="checkbox"
                        selected={isItemSelected}
                        aria-checked={isItemSelected}
                        onClick={(event) => handleClick(event, row.id)}
                        sx={{ cursor: 'pointer' }}
                      >
                        <TableCell padding="checkbox">
                          <Checkbox checked={isItemSelected} />
                        </TableCell>
                        <TableCell>{row.subdivision}</TableCell>
                        <TableCell>{row.branch}</TableCell>
                        <TableCell>{row.user}</TableCell>
                        <TableCell>{row.well}</TableCell>
                        <TableCell>{row.lesson}</TableCell>
                        <TableCell>
                          <Chip
                            label={getStatusLabel(row.status)}
                            color={getStatusColor(row.status)}
                            size="small"
                            variant={row.status === 'In process' ? 'outlined' : 'filled'}
                          />
                        </TableCell>
                        <TableCell>
                          {row.grade > 0 ? row.grade.toFixed(2) : '-'}
                        </TableCell>
                        <TableCell>{row.startTime}</TableCell>
                        <TableCell>{row.endTime || '-'}</TableCell>
                        <TableCell>
                          <Tooltip title={t('view_details')}>
                            <IconButton>
                              <Iconify icon="solar:eye-bold" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                {emptyRows > 0 && (
                  <TableRow style={{ height: 53 * emptyRows }}>
                    <TableCell colSpan={11} />
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Scrollbar>

        <TablePagination
          page={page}
          component="div"
          count={filteredResults.length}
          rowsPerPage={rowsPerPage}
          onPageChange={handleChangePage}
          rowsPerPageOptions={[5, 10, 25]}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Card>
    </Box>
  );
}
