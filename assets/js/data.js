/* ===== ITSM mock data + catalog reference =====
   Ports React data/catalog.ts + data/mock.ts. Exposes Data.* (constants, ASSETS,
   INCIDENTS, CHANGES, LICENSES, INCIDENT_SERIES) and helpers. */
(function (global) {
  // ---- Departments --------------------------------------------------------
  const DEPARTMENTS = [
    { id: 'ti', nameKey: 'it' },
    { id: 'financeiro', nameKey: 'finance' },
    { id: 'rh', nameKey: 'hr' },
    { id: 'vendas', nameKey: 'sales' },
    { id: 'marketing', nameKey: 'marketing' },
    { id: 'operacoes', nameKey: 'operations' },
  ];
  function getDepartment(id) {
    return DEPARTMENTS.find((d) => d.id === id) || DEPARTMENTS[0];
  }

  // ---- Asset type / status reference --------------------------------------
  const ASSET_TYPES = ['notebook', 'desktop', 'servidor', 'rede', 'mobile', 'software'];
  const ASSET_STATUSES = ['em-uso', 'estoque', 'manutencao', 'baixado'];

  const ASSET_TYPE_ICON = {
    notebook: 'laptop',
    desktop: 'monitor',
    servidor: 'server',
    rede: 'router',
    mobile: 'smartphone',
    software: 'package',
  };

  const ASSET_STATUS_COLOR = {
    'em-uso': 'success',
    estoque: 'brand',
    manutencao: 'warning',
    baixado: 'gray',
  };

  // ---- Incident reference -------------------------------------------------
  const INCIDENT_STATUSES = ['aberto', 'em-andamento', 'resolvido'];
  const INCIDENT_PRIORITIES = ['baixa', 'media', 'alta', 'critica'];
  const ACTIVE_INCIDENT_STATUSES = ['aberto', 'em-andamento'];

  const INCIDENT_STATUS_COLOR = {
    aberto: 'brand',
    'em-andamento': 'warning',
    resolvido: 'success',
  };
  const INCIDENT_PRIORITY_COLOR = {
    baixa: 'gray',
    media: 'brand',
    alta: 'warning',
    critica: 'error',
  };
  const INCIDENT_PRIORITY_ICON = {
    baixa: 'arrow-down',
    media: 'minus',
    alta: 'arrow-up',
    critica: 'zap',
  };
  const INCIDENT_SLA_HOURS = { critica: 4, alta: 8, media: 24, baixa: 48 };
  const INCIDENT_CATEGORIES = ['hardware', 'software', 'rede', 'acesso', 'email', 'seguranca'];

  // ---- Change request reference -------------------------------------------
  const CHANGE_TYPES = ['normal', 'emergencial', 'padrao'];
  const CHANGE_RISKS = ['baixo', 'medio', 'alto'];
  const CHANGE_STAGES = ['solicitada', 'aprovada', 'em-implementacao', 'concluida'];
  const CHANGE_STAGE_COLOR = {
    solicitada: '#667085',
    aprovada: '#465fff',
    'em-implementacao': '#f79009',
    concluida: '#12b76a',
  };
  const CHANGE_RISK_COLOR = { baixo: 'success', medio: 'warning', alto: 'error' };
  const CHANGE_TYPE_ICON = { normal: 'git-branch', emergencial: 'alert-triangle', padrao: 'refresh-cw' };

  const TEAM_MEMBERS = ['Rafael Andrade', 'Beatriz Nunes', 'Carlos Mendes', 'Daniela Rocha', 'Eduardo Lima'];

  // ---- Time helpers -------------------------------------------------------
  const now = new Date();
  const hoursAgo = (h) => new Date(now.getTime() - h * 3600000).toISOString();
  const hoursFromNow = (h) => new Date(now.getTime() + h * 3600000).toISOString();
  const daysAgo = (d) => new Date(now.getTime() - d * 86400000).toISOString().slice(0, 10);
  const daysFromNow = (d) => new Date(now.getTime() + d * 86400000).toISOString().slice(0, 10);

  // ---- Assets / CMDB ------------------------------------------------------
  let evtSeq = 0;
  const ev = (kind, detail, at) => ({ id: ++evtSeq, kind, detail, at });

  function asset(id, tag, name, type, status, owner, department, manufacturer, model, acquiredDaysAgo, warrantyDays, cost, specs, history) {
    history = history || [];
    const acquiredAt = daysAgo(acquiredDaysAgo);
    return {
      id,
      tag,
      name,
      type,
      status,
      owner,
      department,
      manufacturer,
      model,
      acquiredAt,
      warrantyUntil: daysFromNow(warrantyDays),
      cost,
      specs,
      history: history.length ? history : [ev('created', tag, acquiredAt)],
    };
  }

  const ASSETS = [
    asset(1, 'NB-0042', 'Notebook Dell Latitude', 'notebook', 'em-uso', 'Rafael Andrade', 'ti', 'Dell', 'Latitude 5440', 420, 310, 6800, [
      { label: 'CPU', value: 'Intel i7-1355U' },
      { label: 'RAM', value: '16 GB' },
      { label: 'Disco', value: '512 GB SSD' },
      { label: 'SO', value: 'Windows 11 Pro' },
    ], [ev('created', 'NB-0042', daysAgo(420)), ev('assigned', 'Rafael Andrade', daysAgo(380))]),
    asset(2, 'NB-0043', 'Notebook Lenovo ThinkPad', 'notebook', 'em-uso', 'Beatriz Nunes', 'financeiro', 'Lenovo', 'ThinkPad T14', 300, 430, 7200, [
      { label: 'CPU', value: 'AMD Ryzen 7 PRO' },
      { label: 'RAM', value: '32 GB' },
      { label: 'Disco', value: '1 TB SSD' },
      { label: 'SO', value: 'Windows 11 Pro' },
    ]),
    asset(3, 'NB-0044', 'MacBook Pro 14"', 'notebook', 'em-uso', 'Daniela Rocha', 'marketing', 'Apple', 'MacBook Pro M3', 180, 550, 18500, [
      { label: 'CPU', value: 'Apple M3 Pro' },
      { label: 'RAM', value: '18 GB' },
      { label: 'Disco', value: '512 GB SSD' },
      { label: 'SO', value: 'macOS Sonoma' },
    ]),
    asset(4, 'NB-0045', 'Notebook HP ProBook', 'notebook', 'manutencao', 'Eduardo Lima', 'vendas', 'HP', 'ProBook 450 G10', 520, -30, 5400, [
      { label: 'CPU', value: 'Intel i5-1335U' },
      { label: 'RAM', value: '16 GB' },
      { label: 'Disco', value: '256 GB SSD' },
      { label: 'SO', value: 'Windows 11 Pro' },
    ], [ev('created', 'NB-0045', daysAgo(520)), ev('assigned', 'Eduardo Lima', daysAgo(500)), ev('maintenance', 'Troca de bateria', daysAgo(4))]),
    asset(5, 'NB-0046', 'Notebook Acer Aspire', 'notebook', 'estoque', null, 'ti', 'Acer', 'Aspire 5', 90, 640, 3900, [
      { label: 'CPU', value: 'Intel i5-1235U' },
      { label: 'RAM', value: '8 GB' },
      { label: 'Disco', value: '512 GB SSD' },
      { label: 'SO', value: 'Windows 11 Home' },
    ]),
    asset(6, 'DT-0101', 'Desktop Dell OptiPlex', 'desktop', 'em-uso', 'Carlos Mendes', 'operacoes', 'Dell', 'OptiPlex 7010', 610, 120, 4200, [
      { label: 'CPU', value: 'Intel i5-13500' },
      { label: 'RAM', value: '16 GB' },
      { label: 'Disco', value: '512 GB SSD' },
      { label: 'SO', value: 'Windows 11 Pro' },
    ]),
    asset(7, 'DT-0102', 'Desktop HP EliteDesk', 'desktop', 'em-uso', 'Fernanda Dias', 'rh', 'HP', 'EliteDesk 800 G9', 540, 190, 4800, [
      { label: 'CPU', value: 'Intel i7-13700' },
      { label: 'RAM', value: '32 GB' },
      { label: 'Disco', value: '1 TB SSD' },
      { label: 'SO', value: 'Windows 11 Pro' },
    ]),
    asset(8, 'DT-0103', 'Workstation Lenovo', 'desktop', 'em-uso', 'Gabriel Souza', 'marketing', 'Lenovo', 'ThinkStation P3', 200, 530, 11200, [
      { label: 'CPU', value: 'Intel i9-13900' },
      { label: 'RAM', value: '64 GB' },
      { label: 'GPU', value: 'RTX A2000' },
      { label: 'SO', value: 'Windows 11 Pro' },
    ]),
    asset(9, 'DT-0104', 'Desktop Positivo', 'desktop', 'estoque', null, 'ti', 'Positivo', 'Master D580', 70, 660, 3100, [
      { label: 'CPU', value: 'Intel i5-12400' },
      { label: 'RAM', value: '8 GB' },
      { label: 'Disco', value: '256 GB SSD' },
    ]),
    asset(10, 'DT-0105', 'Desktop Dell (RH)', 'desktop', 'baixado', null, 'rh', 'Dell', 'OptiPlex 3080', 1500, -400, 2800, [
      { label: 'CPU', value: 'Intel i3-10100' },
      { label: 'RAM', value: '8 GB' },
      { label: 'Disco', value: '256 GB SSD' },
    ], [ev('created', 'DT-0105', daysAgo(1500)), ev('status', 'Baixado por fim de vida útil', daysAgo(30))]),
    asset(11, 'SRV-001', 'Servidor de Aplicação', 'servidor', 'em-uso', null, 'ti', 'Dell', 'PowerEdge R750', 730, 370, 38000, [
      { label: 'CPU', value: '2x Xeon Silver 4314' },
      { label: 'RAM', value: '128 GB ECC' },
      { label: 'Disco', value: '4x 1.92 TB SSD RAID10' },
      { label: 'SO', value: 'Ubuntu Server 22.04' },
      { label: 'IP', value: '10.0.1.10' },
    ]),
    asset(12, 'SRV-002', 'Servidor de Banco de Dados', 'servidor', 'em-uso', null, 'ti', 'HPE', 'ProLiant DL380', 800, 290, 42000, [
      { label: 'CPU', value: '2x Xeon Gold 5318' },
      { label: 'RAM', value: '256 GB ECC' },
      { label: 'Disco', value: '6x 3.84 TB SSD RAID10' },
      { label: 'SO', value: 'Rocky Linux 9' },
      { label: 'IP', value: '10.0.1.11' },
    ]),
    asset(13, 'SRV-003', 'Servidor de Virtualização', 'servidor', 'em-uso', null, 'ti', 'Dell', 'PowerEdge R650', 410, 690, 35000, [
      { label: 'CPU', value: '2x Xeon Gold 6330' },
      { label: 'RAM', value: '192 GB ECC' },
      { label: 'Hypervisor', value: 'VMware ESXi 8' },
      { label: 'IP', value: '10.0.1.12' },
    ]),
    asset(14, 'SRV-004', 'Servidor de Backup', 'servidor', 'manutencao', null, 'ti', 'Synology', 'RackStation RS3621', 350, 410, 22000, [
      { label: 'Bays', value: '12x 16 TB HDD' },
      { label: 'RAID', value: 'SHR-2' },
      { label: 'IP', value: '10.0.1.20' },
    ], [ev('created', 'SRV-004', daysAgo(350)), ev('maintenance', 'Substituição de disco degradado', daysAgo(2))]),
    asset(15, 'SRV-005', 'Servidor de Arquivos', 'servidor', 'estoque', null, 'ti', 'Dell', 'PowerEdge T550', 60, 700, 28000, [
      { label: 'CPU', value: 'Xeon Silver 4310' },
      { label: 'RAM', value: '64 GB ECC' },
      { label: 'Disco', value: '8x 4 TB HDD' },
    ]),
    asset(16, 'NET-201', 'Switch Core', 'rede', 'em-uso', null, 'ti', 'Cisco', 'Catalyst 9300', 900, 200, 26000, [
      { label: 'Portas', value: '48x 1G + 4x 10G' },
      { label: 'IP', value: '10.0.0.1' },
      { label: 'Firmware', value: 'IOS-XE 17.9' },
    ]),
    asset(17, 'NET-202', 'Switch Acesso 2º Andar', 'rede', 'em-uso', null, 'operacoes', 'HPE', 'Aruba 2930F', 640, 110, 9800, [
      { label: 'Portas', value: '24x 1G PoE+' },
      { label: 'IP', value: '10.0.0.2' },
    ]),
    asset(18, 'NET-203', 'Firewall Perímetro', 'rede', 'em-uso', null, 'ti', 'Fortinet', 'FortiGate 100F', 520, 210, 18500, [
      { label: 'Throughput', value: '10 Gbps' },
      { label: 'IP', value: '10.0.0.254' },
      { label: 'Firmware', value: 'FortiOS 7.4' },
    ]),
    asset(19, 'NET-204', 'Access Point Recepção', 'rede', 'em-uso', null, 'operacoes', 'Ubiquiti', 'UniFi U6 Pro', 300, 430, 1400, [
      { label: 'Wi-Fi', value: 'Wi-Fi 6' },
      { label: 'IP', value: '10.0.5.21' },
    ]),
    asset(20, 'NET-205', 'Roteador Link Secundário', 'rede', 'estoque', null, 'ti', 'MikroTik', 'CCR2004', 80, 650, 5200, [
      { label: 'Portas', value: '12x 1G + 4x SFP+' },
    ]),
    asset(21, 'MOB-301', 'iPhone Diretoria', 'mobile', 'em-uso', 'Helena Castro', 'operacoes', 'Apple', 'iPhone 15 Pro', 210, 520, 9200, [
      { label: 'Armazenamento', value: '256 GB' },
      { label: 'SO', value: 'iOS 17' },
      { label: 'Linha', value: '+55 11 9xxxx-0001' },
    ]),
    asset(22, 'MOB-302', 'Samsung Galaxy Vendas', 'mobile', 'em-uso', 'Eduardo Lima', 'vendas', 'Samsung', 'Galaxy S24', 150, 580, 6500, [
      { label: 'Armazenamento', value: '256 GB' },
      { label: 'SO', value: 'Android 14' },
    ]),
    asset(23, 'MOB-303', 'iPad Apresentações', 'mobile', 'estoque', null, 'marketing', 'Apple', 'iPad Air', 120, 610, 5800, [
      { label: 'Armazenamento', value: '128 GB' },
      { label: 'SO', value: 'iPadOS 17' },
    ]),
    asset(24, 'MOB-304', 'Galaxy Tab Operações', 'mobile', 'manutencao', 'Carlos Mendes', 'operacoes', 'Samsung', 'Galaxy Tab S9', 260, 100, 4200, [
      { label: 'Armazenamento', value: '128 GB' },
      { label: 'SO', value: 'Android 14' },
    ], [ev('created', 'MOB-304', daysAgo(260)), ev('maintenance', 'Tela trincada — em reparo', daysAgo(6))]),
    asset(25, 'SW-401', 'Microsoft 365 E3', 'software', 'em-uso', null, 'ti', 'Microsoft', 'Office 365 E3', 365, 90, 0, [
      { label: 'Tipo', value: 'Assinatura' },
      { label: 'Seats', value: '120' },
    ]),
    asset(26, 'SW-402', 'Adobe Creative Cloud', 'software', 'em-uso', null, 'marketing', 'Adobe', 'Creative Cloud', 200, 165, 0, [
      { label: 'Tipo', value: 'Assinatura' },
      { label: 'Seats', value: '15' },
    ]),
    asset(27, 'SW-403', 'AutoCAD LT', 'software', 'em-uso', null, 'operacoes', 'Autodesk', 'AutoCAD LT 2024', 150, 215, 0, [
      { label: 'Tipo', value: 'Assinatura anual' },
      { label: 'Seats', value: '5' },
    ]),
    asset(28, 'SW-404', 'Windows Server 2022', 'software', 'em-uso', null, 'ti', 'Microsoft', 'Windows Server Datacenter', 730, 730, 0, [
      { label: 'Tipo', value: 'Licença perpétua' },
      { label: 'Cores', value: '32' },
    ]),
    asset(29, 'NB-0047', 'Notebook Dell Inspiron', 'notebook', 'em-uso', 'Igor Pereira', 'vendas', 'Dell', 'Inspiron 15', 280, 450, 4100, [{ label: 'RAM', value: '16 GB' }]),
    asset(30, 'NB-0048', 'Notebook Lenovo IdeaPad', 'notebook', 'em-uso', 'Juliana Alves', 'rh', 'Lenovo', 'IdeaPad 3', 330, 400, 3600, [{ label: 'RAM', value: '8 GB' }]),
    asset(31, 'NB-0049', 'MacBook Air M2', 'notebook', 'em-uso', 'Karen Lopes', 'marketing', 'Apple', 'MacBook Air M2', 240, 490, 9800, [{ label: 'RAM', value: '16 GB' }]),
    asset(32, 'NB-0050', 'Notebook HP Pavilion', 'notebook', 'estoque', null, 'ti', 'HP', 'Pavilion 14', 50, 670, 3800, [{ label: 'RAM', value: '16 GB' }]),
    asset(33, 'NB-0051', 'Notebook Samsung Book', 'notebook', 'manutencao', 'Lucas Faria', 'financeiro', 'Samsung', 'Galaxy Book3', 190, 80, 4500, [{ label: 'RAM', value: '16 GB' }]),
    asset(34, 'DT-0106', 'Desktop Dell Vostro', 'desktop', 'em-uso', 'Marcos Reis', 'financeiro', 'Dell', 'Vostro 3710', 410, 230, 3700, [{ label: 'RAM', value: '16 GB' }]),
    asset(35, 'DT-0107', 'Desktop HP Pro', 'desktop', 'em-uso', 'Natália Gomes', 'vendas', 'HP', 'Pro Tower 290', 460, 170, 3500, [{ label: 'RAM', value: '8 GB' }]),
    asset(36, 'DT-0108', 'Desktop Lenovo V50', 'desktop', 'em-uso', 'Otávio Pinto', 'operacoes', 'Lenovo', 'V50s', 380, 250, 3300, [{ label: 'RAM', value: '8 GB' }]),
    asset(37, 'DT-0109', 'Desktop Dell (Marketing)', 'desktop', 'estoque', null, 'marketing', 'Dell', 'OptiPlex 5000', 65, 665, 4000, [{ label: 'RAM', value: '16 GB' }]),
    asset(38, 'DT-0110', 'Desktop antigo (baixa)', 'desktop', 'baixado', null, 'operacoes', 'HP', 'Compaq Elite', 1800, -700, 2200, [{ label: 'RAM', value: '4 GB' }]),
    asset(39, 'NET-206', 'Switch Acesso 3º Andar', 'rede', 'em-uso', null, 'ti', 'HPE', 'Aruba 2930F', 700, 90, 9800, [{ label: 'Portas', value: '24x 1G PoE+' }]),
    asset(40, 'NET-207', 'Access Point Sala Reunião', 'rede', 'em-uso', null, 'operacoes', 'Ubiquiti', 'UniFi U6 Lite', 280, 450, 950, [{ label: 'Wi-Fi', value: 'Wi-Fi 6' }]),
    asset(41, 'NET-208', 'Access Point Almoxarifado', 'rede', 'estoque', null, 'ti', 'Ubiquiti', 'UniFi U6 Lite', 40, 690, 950, [{ label: 'Wi-Fi', value: 'Wi-Fi 6' }]),
    asset(42, 'MOB-305', 'iPhone Suporte', 'mobile', 'em-uso', 'Rafael Andrade', 'ti', 'Apple', 'iPhone 14', 320, 410, 6800, [{ label: 'SO', value: 'iOS 17' }]),
    asset(43, 'MOB-306', 'Galaxy A54 RH', 'mobile', 'em-uso', 'Juliana Alves', 'rh', 'Samsung', 'Galaxy A54', 240, 490, 2400, [{ label: 'SO', value: 'Android 14' }]),
    asset(44, 'MOB-307', 'iPhone Vendas 2', 'mobile', 'estoque', null, 'vendas', 'Apple', 'iPhone 13', 380, 350, 5200, [{ label: 'SO', value: 'iOS 17' }]),
    asset(45, 'SW-405', 'Slack Business+', 'software', 'em-uso', null, 'ti', 'Salesforce', 'Slack Business+', 180, 185, 0, [{ label: 'Seats', value: '90' }]),
    asset(46, 'SW-406', 'Jira Software', 'software', 'em-uso', null, 'ti', 'Atlassian', 'Jira Cloud', 220, 145, 0, [{ label: 'Seats', value: '40' }]),
    asset(47, 'SW-407', 'Antivírus Corporativo', 'software', 'em-uso', null, 'ti', 'CrowdStrike', 'Falcon Pro', 150, 60, 0, [{ label: 'Endpoints', value: '180' }]),
    asset(48, 'SW-408', 'Zoom Business', 'software', 'em-uso', null, 'operacoes', 'Zoom', 'Zoom Business', 90, 275, 0, [{ label: 'Seats', value: '50' }]),
    asset(49, 'SRV-006', 'Servidor Web Edge', 'servidor', 'em-uso', null, 'ti', 'Dell', 'PowerEdge R350', 270, 460, 16000, [{ label: 'SO', value: 'Debian 12' }, { label: 'IP', value: '10.0.1.30' }]),
    asset(50, 'NB-0052', 'Notebook reserva', 'notebook', 'estoque', null, 'ti', 'Dell', 'Latitude 3540', 45, 685, 4300, [{ label: 'RAM', value: '16 GB' }]),
  ];

  // ---- Incidents ----------------------------------------------------------
  function incident(id, ref, title, status, priority, assetId, requester, assignee, category, createdHoursAgo, dueInHours) {
    const resolved = status === 'resolvido';
    return {
      id,
      ref,
      title,
      description: title + '.',
      status,
      priority,
      assetId,
      requester,
      assignee,
      category,
      createdAt: hoursAgo(createdHoursAgo),
      updatedAt: hoursAgo(Math.max(0.5, Math.round(createdHoursAgo / 2))),
      resolutionDue: resolved ? hoursAgo(Math.round(createdHoursAgo / 3)) : hoursFromNow(dueInHours),
      resolvedAt: resolved ? hoursAgo(Math.round(createdHoursAgo / 3)) : null,
    };
  }

  const INCIDENTS = [
    incident(1, 'INC-2041', 'Servidor de aplicação com alta latência', 'em-andamento', 'critica', 11, 'Carlos Mendes', 'Rafael Andrade', 'rede', 3, 1),
    incident(2, 'INC-2042', 'Notebook não liga após atualização', 'aberto', 'alta', 4, 'Eduardo Lima', 'Beatriz Nunes', 'hardware', 5, -1),
    incident(3, 'INC-2043', 'Sem acesso à VPN corporativa', 'aberto', 'alta', null, 'Natália Gomes', 'Carlos Mendes', 'rede', 2, 4),
    incident(4, 'INC-2044', 'E-mails não chegam ao destinatário', 'em-andamento', 'media', null, 'Juliana Alves', 'Daniela Rocha', 'email', 8, 12),
    incident(5, 'INC-2045', 'Backup noturno falhou', 'em-andamento', 'critica', 14, 'Rafael Andrade', 'Rafael Andrade', 'software', 10, 2),
    incident(6, 'INC-2046', 'Impressora do RH offline', 'resolvido', 'baixa', null, 'Fernanda Dias', 'Eduardo Lima', 'hardware', 30, 0),
    incident(7, 'INC-2047', 'Firewall bloqueando aplicação interna', 'em-andamento', 'alta', 18, 'Gabriel Souza', 'Carlos Mendes', 'rede', 6, 3),
    incident(8, 'INC-2048', 'Lentidão no banco de dados', 'aberto', 'critica', 12, 'Marcos Reis', 'Rafael Andrade', 'software', 1, 3),
    incident(9, 'INC-2049', 'Tela do tablet trincada', 'em-andamento', 'baixa', 24, 'Carlos Mendes', 'Beatriz Nunes', 'hardware', 18, 30),
    incident(10, 'INC-2050', 'Conta de usuário bloqueada', 'resolvido', 'media', null, 'Igor Pereira', 'Daniela Rocha', 'acesso', 26, 0),
    incident(11, 'INC-2051', 'Wi-Fi instável no 2º andar', 'aberto', 'media', 17, 'Otávio Pinto', null, 'rede', 4, 18),
    incident(12, 'INC-2052', 'Suspeita de phishing reportada', 'em-andamento', 'critica', null, 'Helena Castro', 'Rafael Andrade', 'seguranca', 1, 2),
    incident(13, 'INC-2053', 'Licença do Office expirada', 'aberto', 'media', 25, 'Lucas Faria', 'Eduardo Lima', 'software', 12, 20),
    incident(14, 'INC-2054', 'Disco do servidor de backup degradado', 'em-andamento', 'alta', 14, 'Rafael Andrade', 'Carlos Mendes', 'hardware', 7, 6),
    incident(15, 'INC-2055', 'Acesso negado à pasta compartilhada', 'resolvido', 'baixa', 15, 'Karen Lopes', 'Daniela Rocha', 'acesso', 40, 0),
    incident(16, 'INC-2056', 'Switch do 3º andar reiniciando', 'aberto', 'alta', 39, 'Otávio Pinto', 'Carlos Mendes', 'rede', 3, 5),
    incident(17, 'INC-2057', 'Aplicativo de vendas travando', 'em-andamento', 'media', 22, 'Eduardo Lima', 'Beatriz Nunes', 'software', 9, 14),
    incident(18, 'INC-2058', 'Notebook lento ao iniciar', 'resolvido', 'baixa', 30, 'Juliana Alves', 'Eduardo Lima', 'hardware', 50, 0),
    incident(19, 'INC-2059', 'Erro de certificado SSL no portal', 'aberto', 'alta', 49, 'Gabriel Souza', 'Rafael Andrade', 'seguranca', 2, 6),
    incident(20, 'INC-2060', 'Redefinição de senha de e-mail', 'resolvido', 'baixa', null, 'Marcos Reis', 'Daniela Rocha', 'acesso', 22, 0),
    incident(21, 'INC-2061', 'Antivírus desatualizado em endpoint', 'em-andamento', 'media', 47, 'Rafael Andrade', 'Rafael Andrade', 'seguranca', 16, 20),
    incident(22, 'INC-2062', 'Telefone IP sem registro', 'aberto', 'baixa', null, 'Fernanda Dias', null, 'rede', 5, 40),
    incident(23, 'INC-2063', 'Falha de sincronização do OneDrive', 'resolvido', 'media', 1, 'Rafael Andrade', 'Eduardo Lima', 'software', 33, 0),
    incident(24, 'INC-2064', 'Servidor de virtualização sem espaço', 'em-andamento', 'critica', 13, 'Carlos Mendes', 'Rafael Andrade', 'software', 4, 2),
  ];

  // ---- Change requests ----------------------------------------------------
  function change(id, ref, title, type, risk, status, requester, approver, windowInDays, assetIds, createdDaysAgo) {
    return {
      id,
      ref,
      title,
      description: title + '.',
      type,
      risk,
      status,
      requester,
      approver,
      windowStart: new Date(now.getTime() + windowInDays * 86400000).toISOString(),
      assetIds,
      createdAt: daysAgo(createdDaysAgo),
    };
  }

  const CHANGES = [
    change(1, 'CHG-501', 'Atualização de firmware do firewall', 'normal', 'medio', 'solicitada', 'Carlos Mendes', null, 5, [18], 2),
    change(2, 'CHG-502', 'Expansão de memória do servidor de BD', 'normal', 'alto', 'aprovada', 'Rafael Andrade', 'Beatriz Nunes', 7, [12], 4),
    change(3, 'CHG-503', 'Migração de e-mail para Microsoft 365', 'normal', 'alto', 'em-implementacao', 'Daniela Rocha', 'Rafael Andrade', -1, [25], 12),
    change(4, 'CHG-504', 'Patch de segurança crítico nos servidores', 'emergencial', 'alto', 'aprovada', 'Rafael Andrade', 'Carlos Mendes', 1, [11, 12, 13], 1),
    change(5, 'CHG-505', 'Rotação trimestral de certificados SSL', 'padrao', 'baixo', 'concluida', 'Carlos Mendes', 'Rafael Andrade', -10, [49], 18),
    change(6, 'CHG-506', 'Substituição do switch core', 'normal', 'alto', 'solicitada', 'Carlos Mendes', null, 14, [16], 3),
    change(7, 'CHG-507', 'Atualização do VMware ESXi 8', 'normal', 'medio', 'aprovada', 'Rafael Andrade', 'Beatriz Nunes', 6, [13], 6),
    change(8, 'CHG-508', 'Reinício emergencial do servidor de backup', 'emergencial', 'medio', 'concluida', 'Rafael Andrade', 'Carlos Mendes', -3, [14], 4),
    change(9, 'CHG-509', 'Provisionamento de novo AP no 3º andar', 'padrao', 'baixo', 'em-implementacao', 'Carlos Mendes', 'Rafael Andrade', 0, [41], 5),
    change(10, 'CHG-510', 'Renovação do contrato Adobe CC', 'normal', 'baixo', 'solicitada', 'Daniela Rocha', null, 20, [26], 8),
    change(11, 'CHG-511', 'Upgrade de banda do link principal', 'normal', 'medio', 'aprovada', 'Carlos Mendes', 'Beatriz Nunes', 10, [18, 16], 9),
    change(12, 'CHG-512', 'Reset de fábrica em notebook devolvido', 'padrao', 'baixo', 'concluida', 'Eduardo Lima', 'Rafael Andrade', -5, [10], 15),
    change(13, 'CHG-513', 'Implantação de MFA para todos os usuários', 'normal', 'alto', 'em-implementacao', 'Rafael Andrade', 'Carlos Mendes', -2, [], 20),
    change(14, 'CHG-514', 'Atualização de política de backup', 'padrao', 'baixo', 'solicitada', 'Rafael Andrade', null, 12, [14, 15], 1),
    change(15, 'CHG-515', 'Correção emergencial de DNS interno', 'emergencial', 'alto', 'concluida', 'Carlos Mendes', 'Rafael Andrade', -1, [16, 18], 0),
    change(16, 'CHG-516', 'Padronização de imagem do Windows 11', 'normal', 'medio', 'aprovada', 'Beatriz Nunes', 'Rafael Andrade', 8, [], 7),
  ];

  // ---- Licenses / contracts ----------------------------------------------
  function license(id, software, vendor, total, used, expiresInDays, cost, contractRef) {
    return { id, software, vendor, total, used, expiresAt: daysFromNow(expiresInDays), cost, contractRef };
  }

  const LICENSES = [
    license(1, 'Microsoft 365 E3', 'Microsoft', 120, 112, 75, 86400, 'MS-2024-0012'),
    license(2, 'Adobe Creative Cloud', 'Adobe', 15, 15, 18, 32400, 'ADB-2023-0457'),
    license(3, 'AutoCAD LT', 'Autodesk', 5, 4, 120, 14500, 'ADK-2024-0098'),
    license(4, 'Windows Server Datacenter', 'Microsoft', 32, 32, 200, 28000, 'MS-2023-1180'),
    license(5, 'Slack Business+', 'Salesforce', 100, 90, 60, 21600, 'SLK-2024-0033'),
    license(6, 'Jira Software Cloud', 'Atlassian', 50, 40, 95, 18000, 'ATL-2024-0211'),
    license(7, 'CrowdStrike Falcon Pro', 'CrowdStrike', 200, 180, 12, 96000, 'CRS-2024-0007'),
    license(8, 'Zoom Business', 'Zoom', 60, 50, 145, 13200, 'ZM-2024-0156'),
    license(9, 'GitHub Enterprise', 'GitHub', 40, 36, 30, 24000, 'GH-2024-0078'),
    license(10, 'Veeam Backup', 'Veeam', 10, 8, 5, 19500, 'VM-2023-0341'),
    license(11, 'VMware vSphere', 'Broadcom', 6, 6, 220, 42000, 'VMW-2023-0512'),
    license(12, 'FortiGate Support', 'Fortinet', 1, 1, 40, 16800, 'FTN-2024-0090'),
    license(13, 'Salesforce Sales Cloud', 'Salesforce', 25, 22, 88, 45000, 'SF-2024-0445'),
    license(14, 'Figma Organization', 'Figma', 20, 17, -4, 9600, 'FIG-2023-0190'),
  ];

  // ---- Dashboard / report series -----------------------------------------
  const DAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'];

  const INCIDENT_SERIES = {
    week: { categories: DAYS.slice(), opened: [6, 8, 5, 9, 7, 2, 1], resolved: [4, 7, 6, 8, 9, 3, 2] },
    month: { categories: MONTHS.slice(), opened: [82, 91, 76, 104, 98, 88], resolved: [78, 88, 80, 99, 101, 92] },
  };

  // ---- Formatting passthroughs (read active lang from I18n) ---------------
  function lang() {
    return global.I18n ? global.I18n.getLang() : 'pt-BR';
  }
  function formatCurrency(v) {
    return global.Format.formatCurrency(v, lang());
  }
  function formatDate(v) {
    return global.Format.formatDate(v, lang());
  }
  function fromNow(v) {
    return global.Format.fromNow(v, lang());
  }
  function formatNumber(v) {
    return global.Format.formatNumber(v, lang());
  }

  global.Data = {
    DEPARTMENTS,
    getDepartment,
    ASSET_TYPES,
    ASSET_STATUSES,
    ASSET_TYPE_ICON,
    ASSET_STATUS_COLOR,
    INCIDENT_STATUSES,
    INCIDENT_PRIORITIES,
    ACTIVE_INCIDENT_STATUSES,
    INCIDENT_STATUS_COLOR,
    INCIDENT_PRIORITY_COLOR,
    INCIDENT_PRIORITY_ICON,
    INCIDENT_SLA_HOURS,
    INCIDENT_CATEGORIES,
    CHANGE_TYPES,
    CHANGE_RISKS,
    CHANGE_STAGES,
    CHANGE_STAGE_COLOR,
    CHANGE_RISK_COLOR,
    CHANGE_TYPE_ICON,
    TEAM_MEMBERS,
    ASSETS,
    INCIDENTS,
    CHANGES,
    LICENSES,
    INCIDENT_SERIES,
    formatCurrency,
    formatDate,
    fromNow,
    formatNumber,
  };
})(window);
