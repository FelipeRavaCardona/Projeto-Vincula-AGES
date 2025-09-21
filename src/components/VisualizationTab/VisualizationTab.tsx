// frontend/src/components/VisualizationTab/VisualizationTab.tsx
'use client';

import React, { useEffect, useState } from 'react';

import SearchIcon from '@mui/icons-material/Search';
import {
  Alert,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';

import {
  AvailableFile,
  FileData,
  getAvailableFiles,
  getFileData,
} from '@/services/mock/visualizationService';
import { t } from '@/texts';

import styles from './VisualizationTab.module.css';

interface VisualizationTabProps {
  caseId: string;
}

export const VisualizationTab = ({ caseId }: VisualizationTabProps) => {
  const [files, setFiles] = useState<AvailableFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<AvailableFile | null>(null);
  const [loadingFileId, setLoadingFileId] = useState<string | null>(null);
  const [isLoadingFiles, setIsLoadingFiles] = useState(true);
  const [filesError, setFilesError] = useState<string | null>(null);

  const [data, setData] = useState<FileData | null>(null);
  const [filteredData, setFilteredData] = useState<FileData | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [investigado, setInvestigado] = useState('');
  const [cpfCnpj, setCpfCnpj] = useState('');
  const [destino, setDestino] = useState('');


  useEffect(() => {
    setIsLoadingFiles(true);
    getAvailableFiles(caseId)
      .then((data) => setFiles(data))
      .catch((_err) => setFilesError(t('visualization.filesLoadError')))
      .finally(() => setIsLoadingFiles(false));
  }, [caseId]);


  useEffect(() => {
    if (!data) return;

    let filtered = data.rows;

    // Filtro por investigado (nome do titular)
    if (investigado.trim()) {
      filtered = filtered.filter((row) =>
        String(row['NOME DO TITULAR'] || '')
          .toLowerCase()
          .includes(investigado.toLowerCase())
      );
    }

    // Filtro por CPF/CNPJ (origem ou destino)
    if (cpfCnpj.trim()) {
      filtered = filtered.filter((row) =>
        String(row['CPF/CNPJ ORIGEM'] || '')
          .toLowerCase()
          .includes(cpfCnpj.toLowerCase()) ||
        String(row['CPF/CNPJ DESTINO'] || '')
          .toLowerCase()
          .includes(cpfCnpj.toLowerCase())
      );
    }

    // Filtro por destino (nome destino)
    if (destino.trim()) {
      filtered = filtered.filter((row) =>
        String(row['NOME DESTINO'] || '')
          .toLowerCase()
          .includes(destino.toLowerCase())
      );
    }

    setFilteredData({
      ...data,
      rows: filtered,
    });
  }, [investigado, cpfCnpj, destino, data]);


  const handleFileClick = (file: AvailableFile) => {
    if (selectedFile?.id === file.id) return;

    setSelectedFile(file);
    setLoadingFileId(file.id);
    setIsLoadingData(true);
    setData(null);
    setFilteredData(null);
    setDataError(null);

    getFileData(caseId, file.id)
      .then((fileData) => {
        setData(fileData);
        setFilteredData(fileData); 
      })
      .catch((_err) => setDataError(t('visualization.dataLoadError')))
      .finally(() => {
        setIsLoadingData(false);
        setLoadingFileId(null);
      });
  };

  const handleClearFilters = () => {
    setInvestigado('');
    setCpfCnpj('');
    setDestino('');
    if (data) {
      setFilteredData(data);
    }
  };

  const applyFilters = () => {
    if (!data) return;

    let filtered = data.rows;


    if (investigado.trim()) {
      filtered = filtered.filter((row) =>
        String(row['NOME DO TITULAR'] || '')
          .toLowerCase()
          .includes(investigado.toLowerCase())
      );
    }


    if (cpfCnpj.trim()) {
      filtered = filtered.filter((row) =>
        String(row['CPF/CNPJ ORIGEM'] || '')
          .toLowerCase()
          .includes(cpfCnpj.toLowerCase()) ||
        String(row['CPF/CNPJ DESTINO'] || '')
          .toLowerCase()
          .includes(cpfCnpj.toLowerCase())
      );
    }


    if (destino.trim()) {
      filtered = filtered.filter((row) =>
        String(row['NOME DESTINO'] || '')
          .toLowerCase()
          .includes(destino.toLowerCase())
      );
    }

    setFilteredData({
      ...data,
      rows: filtered,
    });
  };

  const handleSearch = () => {
    applyFilters();
  };


  const renderFileChips = () => {
    if (isLoadingFiles) return <CircularProgress size={24} />;
    if (filesError) return <Alert severity="error">{filesError}</Alert>;
    if (files.length === 0)
      return <Typography>{t('visualization.noFiles')}</Typography>;

    return (
      <div className={styles.chipsContainer}>
        {files.map((file) => {
          const isSelected = selectedFile?.id === file.id;
          const isLoading = loadingFileId === file.id;
          
          return (
            <Chip
              key={file.id}
              label={
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {file.name}
                  {isLoading && <CircularProgress size={14} />}
                </div>
              }
              className={`${styles.chip} ${isSelected ? styles.selectedChip : ''}`}
              onClick={() => handleFileClick(file)}
              clickable
              disabled={isLoading}
              variant={isSelected ? 'filled' : 'outlined'}
              data-testid={`file-chip-${file.id}`}
            />
          );
        })}
      </div>
    );
  };


  const renderDataTable = () => {
    if (isLoadingData) return <CircularProgress sx={{ mt: 2 }} />;
    if (dataError) return <Alert severity="error">{dataError}</Alert>;
    
    const dataToRender = filteredData || data;
    if (!dataToRender || dataToRender.rows.length === 0) {
      const hasFilters = investigado.trim() || cpfCnpj.trim() || destino.trim();
      const message = hasFilters 
        ? 'Nenhum resultado encontrado para os filtros aplicados.'
        : t('visualization.noData');
      return (
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <Typography sx={{ mt: 2, color: 'text.secondary' }}>{message}</Typography>
          {hasFilters && (
            <Button variant="text" onClick={handleClearFilters} sx={{ mt: 1 }}>
              {t('visualization.clearButton')}
            </Button>
          )}
        </div>
      );
    }

    return (
      <TableContainer className={styles.tableWrapper}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              {dataToRender.columns.map((col) => (
                <TableCell key={col} className={styles.tableHeaderCell}>
                  {col}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {dataToRender.rows.map((row, rowIndex) => (
              <TableRow key={rowIndex} hover className={styles.tableRow}>
                {dataToRender.columns.map((col) => (
                  <TableCell key={`${rowIndex}-${col}`} className={styles.tableCell}>
                    {String(row[col] || '')}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  return (
    <div className={styles.visualizationContainer}>

      <Paper variant="outlined" className={styles.sectionCard}>
        <Typography variant="h6" gutterBottom>{t('visualization.filters')}</Typography>
        <Typography variant="body2" color="text.secondary" className={styles.sectionSubtitle}>
          {t('visualization.filtersDesc')}
        </Typography>
        <div className={styles.chipsContainer}>
          <Chip
            label="CPF - Beto Barbosa"
            onDelete={() => {}}
            className={`${styles.chip} ${styles.filterChip}`}
            variant="outlined"
          />
          <Chip
            label="CPF - Destino X"
            onDelete={() => {}}
            className={`${styles.chip} ${styles.filterChip}`}
            variant="outlined"
          />
        </div>
      </Paper>


      <Paper variant="outlined" className={styles.sectionCard}>
        <Typography variant="h6" gutterBottom>
          {t('visualization.availableFiles', { count: isLoadingFiles ? t('visualization.loading') : files.length })}
        </Typography>
        <Typography variant="body2" color="text.secondary" className={styles.sectionSubtitle}>
          {t('visualization.availableFilesDesc')}
        </Typography>
        {renderFileChips()}
      </Paper>


      {selectedFile && (
        <Paper variant="outlined" className={styles.sectionCard}>
          <Typography variant="h6" gutterBottom>
            {selectedFile.name}
            {filteredData && (
              <Typography variant="caption" component="span" sx={{ ml: 2, color: 'text.secondary' }}>
                ({filteredData.rows.length} {filteredData.rows.length === 1 ? 'registro' : 'registros'})
              </Typography>
            )}
          </Typography>
          
          {/* Filtros da Tabela */}
          <div className={styles.tableFilters}>
            <div className={styles.filterInputGroup}>
              <Typography variant="caption" component="label" className={styles.filterLabel}>
                {t('visualization.investigatedLabel')}
              </Typography>
              <TextField
                placeholder={t('visualization.investigatedPlaceholder')}
                value={investigado}
                onChange={(e) => setInvestigado(e.target.value)}
                variant="outlined"
                size="small"
                fullWidth
              />
            </div>
            <div className={styles.filterInputGroup}>
              <Typography variant="caption" component="label" className={styles.filterLabel}>
                {t('visualization.cpfCnpjLabel')}
              </Typography>
              <TextField
                placeholder={t('visualization.cpfCnpjPlaceholder')}
                value={cpfCnpj}
                onChange={(e) => setCpfCnpj(e.target.value)}
                variant="outlined"
                size="small"
                fullWidth
              />
            </div>
            <div className={styles.filterInputGroup}>
              <Typography variant="caption" component="label" className={styles.filterLabel}>
                {t('visualization.destinationLabel')}
              </Typography>
              <TextField
                placeholder={t('visualization.destinationPlaceholder')}
                value={destino}
                onChange={(e) => setDestino(e.target.value)}
                variant="outlined"
                size="small"
                fullWidth
              />
            </div>
            <div className={styles.filterActions}>
              <Button variant="outlined" onClick={handleClearFilters}>
                {t('visualization.clearButton')}
              </Button>
              <IconButton color="primary" onClick={handleSearch} className={styles.searchButton}>
                <SearchIcon />
              </IconButton>
            </div>
          </div>
          
          {/* A Tabela */}
          {renderDataTable()}
        </Paper>
      )}
    </div>
  );
};