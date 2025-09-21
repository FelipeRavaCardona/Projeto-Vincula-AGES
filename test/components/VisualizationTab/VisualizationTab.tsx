// // frontend/src/components/VisualizationTab/VisualizationTab.tsx
// 'use client';

// import React, { useEffect, useState } from 'react';
// import {
//   Alert,
//   Button,
//   Chip,
//   CircularProgress,
//   IconButton,
//   Paper,
//   Table,
//   TableBody,
//   TableCell,
//   TableContainer,
//   TableHead,
//   TableRow,
//   TextField,
//   Typography,
// } from '@mui/material';
// import SearchIcon from '@mui/icons-material/Search';
// import styles from './VisualizationTab.module.css';
// import {
//   AvailableFile,
//   FileData,
//   getAvailableFiles,
//   getFileData,
// } from '@/services/mock/visualizationService';

// interface VisualizationTabProps {
//   caseId: string;
// }

// export default function VisualizationTab({ caseId }: VisualizationTabProps) {
//   // Estado para os arquivos
//   const [files, setFiles] = useState<AvailableFile[]>([]);
//   const [selectedFile, setSelectedFile] = useState<AvailableFile | null>(null);
//   const [isLoadingFiles, setIsLoadingFiles] = useState(true);
//   const [filesError, setFilesError] = useState<string | null>(null);

//   // Estado para os dados da tabela
//   const [data, setData] = useState<FileData | null>(null);
//   const [isLoadingData, setIsLoadingData] = useState(false);
//   const [dataError, setDataError] = useState<string | null>(null);

//   // Estado dos filtros da tabela
//   const [investigado, setInvestigado] = useState('');
//   const [cpfCnpj, setCpfCnpj] = useState('');
//   const [destino, setDestino] = useState('');

//   // Efeito para buscar a lista de arquivos
//   useEffect(() => {
//     setIsLoadingFiles(true);
//     getAvailableFiles(caseId)
//       .then((data) => setFiles(data))
//       .catch((err) => setFilesError('Falha ao carregar arquivos.'))
//       .finally(() => setIsLoadingFiles(false));
//   }, [caseId]);

//   // Handler para quando um arquivo é clicado
//   const handleFileClick = (file: AvailableFile) => {
//     if (selectedFile?.id === file.id) return;

//     setSelectedFile(file);
//     setIsLoadingData(true);
//     setData(null);
//     setDataError(null);

//     getFileData(caseId, file.id)
//       .then((fileData) => setData(fileData))
//       .catch((err) => setDataError('Falha ao carregar dados do arquivo.'))
//       .finally(() => setIsLoadingData(false));
//   };

//   const handleClearFilters = () => {
//     setInvestigado('');
//     setCpfCnpj('');
//     setDestino('');
//     console.log('Filtros limpos');
//   };

//   const handleSearch = () => {
//     console.log('Buscando com filtros:', { investigado, cpfCnpj, destino });
//     if (selectedFile) {
//       handleFileClick(selectedFile);
//     }
//   };

//   // Renderiza os chips de arquivo
//   const renderFileChips = () => {
//     if (isLoadingFiles) return <CircularProgress size={24} />;
//     if (filesError) return <Alert severity="error">{filesError}</Alert>;
//     if (files.length === 0)
//       return <Typography>Nenhum arquivo disponível.</Typography>;

//     return (
//       <div className={styles.chipsContainer}>
//         {files.map((file) => (
//           <Chip
//             key={file.id}
//             label={file.name}
//             // Controlamos a seleção via className
//             className={`${styles.chip} ${
//               selectedFile?.id === file.id ? styles.selectedChip : ''
//             }`}
//             onClick={() => handleFileClick(file)}
//             clickable
//             variant="outlined"
//           />
//         ))}
//       </div>
//     );
//   };

//   // Renderiza a tabela de dados
//   const renderDataTable = () => {
//     if (isLoadingData) return <CircularProgress sx={{ mt: 2 }} />;
//     if (dataError) return <Alert severity="error">{dataError}</Alert>;
//     if (!data || data.rows.length === 0)
//       return <Typography sx={{ mt: 2 }}>Nenhum dado encontrado.</Typography>;

//     return (
//       <TableContainer className={styles.tableWrapper}>
//         <Table stickyHeader>
//           <TableHead>
//             <TableRow>
//               {data.columns.map((col) => (
//                 <TableCell key={col} className={styles.tableHeaderCell}>
//                   {col}
//                 </TableCell>
//               ))}
//             </TableRow>
//           </TableHead>
//           <TableBody>
//             {data.rows.map((row, rowIndex) => (
//               <TableRow key={rowIndex} hover className={styles.tableRow}>
//                 {data.columns.map((col) => (
//                   <TableCell key={`${rowIndex}-${col}`} className={styles.tableCell}>
//                     {row[col]}
//                   </TableCell>
//                 ))}
//               </TableRow>
//             ))}
//           </TableBody>
//         </Table>
//       </TableContainer>
//     );
//   };

//   return (
//     <div className={styles.visualizationContainer}>
//       {/* Seção FILTROS */}
//       <Paper variant="outlined" className={styles.sectionCard}>
//         <Typography variant="h6" gutterBottom>Filtros</Typography>
//         <Typography variant="body2" color="text.secondary" className={styles.sectionSubtitle}>
//           Clique em um filtro para aplicá-lo
//         </Typography>
//         <div className={styles.chipsContainer}>
//           <Chip
//             label="CPF - Beto Barbosa"
//             onDelete={() => {}}
//             className={`${styles.chip} ${styles.filterChip}`}
//             variant="outlined"
//           />
//           <Chip
//             label="CPF - Destino X"
//             onDelete={() => {}}
//             className={`${styles.chip} ${styles.filterChip}`}
//             variant="outlined"
//           />
//         </div>
//       </Paper>

//       {/* Seção ARQUIVOS DISPONÍVEIS */}
//       <Paper variant="outlined" className={styles.sectionCard}>
//         <Typography variant="h6" gutterBottom>
//           Arquivos Disponíveis ({isLoadingFiles ? '...' : files.length})
//         </Typography>
//         <Typography variant="body2" color="text.secondary" className={styles.sectionSubtitle}>
//           Clique em um arquivo para carregar seus dados para a tabela
//         </Typography>
//         {renderFileChips()}
//       </Paper>

//       {/* Seção TABELA DE DADOS (condicional) */}
//       {selectedFile && (
//         <Paper variant="outlined" className={styles.sectionCard}>
//           <Typography variant="h6" gutterBottom>{selectedFile.name}</Typography>
          
//           {/* Filtros da Tabela */}
//           <div className={styles.tableFilters}>
//             <div className={styles.filterInputGroup}>
//               <Typography variant="caption" component="label" className={styles.filterLabel}>
//                 Investigado
//               </Typography>
//               <TextField
//                 placeholder="Beto Barbosa"
//                 value={investigado}
//                 onChange={(e) => setInvestigado(e.target.value)}
//                 variant="outlined"
//                 size="small"
//                 fullWidth
//               />
//             </div>
//             <div className={styles.filterInputGroup}>
//               <Typography variant="caption" component="label" className={styles.filterLabel}>
//                 CPF | CNPJ
//               </Typography>
//               <TextField
//                 placeholder="Insira o nome ou cpf / cnpj"
//                 value={cpfCnpj}
//                 onChange={(e) => setCpfCnpj(e.target.value)}
//                 variant="outlined"
//                 size="small"
//                 fullWidth
//               />
//             </div>
//             <div className={styles.filterInputGroup}>
//               <Typography variant="caption" component="label" className={styles.filterLabel}>
//                 Destino
//               </Typography>
//               <TextField
//                 placeholder="Insira o nome ou cpf / cnpj destino"
//                 value={destino}
//                 onChange={(e) => setDestino(e.target.value)}
//                 variant="outlined"
//                 size="small"
//                 fullWidth
//               />
//             </div>
//             <div className={styles.filterActions}>
//               <Button variant="outlined" onClick={handleClearFilters}>
//                 Limpar
//               </Button>
//               <IconButton color="primary" onClick={handleSearch} className={styles.searchButton}>
//                 <SearchIcon />
//               </IconButton>
//             </div>
//           </div>
          
//           {/* A Tabela */}
//           {renderDataTable()}
//         </Paper>
//       )}
//     </div>
//   );
// }