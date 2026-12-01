import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  FileText,
  Network,
  ShieldCheck,
  BarChart3,
  Search,
  Bell,
  Play,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Clock,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Layers,
  MapPin,
  Calendar,
  Building2,
  Eye,
  Edit3,
  Trash2,
  X,
  Check,
  Download,
  Printer,
  RotateCcw,
  Cpu,
  Info,
  HelpCircle,
  ExternalLink,
  GitBranch,
  Filter,
  Activity,
  FileSpreadsheet,
  KeyRound,
  AlertCircle,
  ChevronDown,
  UserCheck,
  ClipboardCheck,
  ShieldAlert,
  Zap
} from 'lucide-react';

// ============================================================================
// 1. INITIAL SEED DATASET (36 REALISTIC MUNICIPAL COMPLAINTS, 5 CLUSTERS, INTERVENTIONS)
// ============================================================================

const STORAGE_KEYS = {
  COMPLAINTS: 'grievancelens_complaints_v1',
  CLUSTERS: 'grievancelens_clusters_v1',
  INTERVENTIONS: 'grievancelens_interventions_v1',
  API_KEY: 'grievancelens_gemini_key_v1'
};

const DEPARTMENTS = [
  'Municipal Water Services',
  'Roads & Infrastructure',
  'Electricity Services',
  'Sanitation',
  'Public Transport',
  'Public Administration'
];

const CATEGORIES = [
  'Water Supply & Pressure',
  'Power & Grid Stability',
  'Waste & Sanitation',
  'Road & Pavement Damage',
  'Transit & Mobility',
  'Civic Permits & Drainage'
];

const PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];
const STATUSES = ['Open', 'Investigating', 'Action Planned', 'Resolved'];

const INITIAL_CLUSTERS = [
  {
    id: 'CLU-01',
    title: 'Northridge Zone-B Intermittent Water Supply & Pressure Drop',
    department: 'Municipal Water Services',
    category: 'Water Supply & Pressure',
    ward: 'Northridge Sector 4 (Zone-B)',
    severity: 'Critical',
    confidence: 92,
    trend: '+42%',
    trendDirection: 'up',
    impactScore: 94,
    status: 'Active Systemic Issue',
    summary:
      'Residents across Northridge Sector 4 report severe morning water pressure drops, air sputtering in household taps, and supply windows shrinking to under 30 minutes between 6:30 AM and 9:00 AM.',
    observedEvidence: [
      '8 independent households in Northridge Sector 4 reported pressure loss or dry taps within the same 06:30–09:00 AM peak demand window.',
      'Descriptions use varied phrasing ("tap runs dry", "trickling shower", "25-minute supply", "air sputtering") pointing to hydraulic pressure starvation.',
      'All complaints map to feeder main NR-4B downstream of the Northridge Booster Station.',
      'Temporal frequency accelerated from 1 report/week to 4 reports/week over the past 21 days.'
    ],
    hypothesis:
      'Suspected stuck Pressure Reducing Valve (PRV-14) or partial gate-valve obstruction on the Northridge Zone-B 12-inch distribution sub-main causing head loss during morning peak draw.',
    alternativeHypotheses: [
      'Unreported illegal commercial booster tapping along Northridge Market Road.',
      'Pump cavitation at Booster Station #2 during morning tank refill cycle.'
    ],
    groupingExplanation: {
      semanticTokens: ['pressure', 'trickling', 'dry tap', 'short duration', 'sputtering', 'morning supply'],
      spatialSignal: 'Clustered within 1.1 km radius in Northridge Sector 4 (Zone-B)',
      temporalSignal: '88% occur between 06:30 AM and 09:15 AM',
      exclusionNote:
        'Excluded GRV-2026-1033 ("Stagnant rainwater pooling near Northridge Park storm drain") despite sharing the keywords "water" and "Northridge", because semantic context indicates surface storm drainage rather than pressurized potable supply.'
    },
    investigationSteps: [
      { id: 'st-1', text: 'Deploy digital pressure loggers at hydrants H-402 and H-419 in Northridge Zone-B for 48-hour continuous telemetry.', done: true },
      { id: 'st-2', text: 'Inspect PRV-14 valve chamber at Maple & 4th Ave for diaphragm rupture or silt blockage.', done: true },
      { id: 'st-3', text: 'Perform ultrasonic flow-balance check between Northridge Booster Station outlet and Sector 4 sub-header.', done: false },
      { id: 'st-4', text: 'Audit high-volume commercial meter connections on Northridge Market Road.', done: false }
    ],
    recommendedAction: 'Calibrate/replace PRV-14 valve assembly and rebalance Zone-B morning booster schedule.'
  },
  {
    id: 'CLU-02',
    title: 'Eastside Corridor Recurring Transformer Voltage Dips & Evening Outages',
    department: 'Electricity Services',
    category: 'Power & Grid Stability',
    ward: 'Eastside Industrial Corridor',
    severity: 'High',
    confidence: 88,
    trend: '+31%',
    trendDirection: 'up',
    impactScore: 86,
    status: 'Active Systemic Issue',
    summary:
      'Small businesses and residential blocks bordering the Eastside Corridor experience recurring brownouts, dimming lights, and breaker trips between 7:00 PM and 10:30 PM.',
    observedEvidence: [
      '7 complaints logged across Eastside Industrial Corridor & adjacent Eastside Blocks C-E over 35 days.',
      'Symptoms include "lights flickering", "voltage dropping to 165V", "appliances rebooting", and "transformer humming before cutout".',
      'Events cluster tightly during evening peak lighting and commercial HVAC load hours (19:00–22:30).'
    ],
    hypothesis:
      'Probable phase imbalance and thermal overload on Distribution Transformer DT-88 (500 kVA) caused by unpermitted evening welding/machinery loads on Phase B.',
    alternativeHypotheses: [
      'Degraded neutral grounding connection at Feeder Pillar EP-12.',
      'Loose high-tension jumper on 11kV Eastside Ring Main.'
    ],
    groupingExplanation: {
      semanticTokens: ['voltage', 'dimming', 'flickering', 'brownout', 'tripping', 'evening power'],
      spatialSignal: 'Fed by Eastside Substation Feeder F-03',
      temporalSignal: 'Concentrated in 19:00–22:30 evening load window',
      exclusionNote:
        'Excluded GRV-2026-1035 ("Damaged streetlamp pole after minor fender bender in Riverview") as physical collision damage is unrelated to grid phase instability.'
    },
    investigationSteps: [
      { id: 'st-5', text: 'Capture 3-phase load profile and harmonic distortion log on Transformer DT-88.', done: true },
      { id: 'st-6', text: 'Conduct infrared thermography inspection of Feeder Pillar EP-12 busbars during peak evening load.', done: false },
      { id: 'st-7', text: 'Redistribute single-phase residential connections across Phases A, B, and C.', done: false }
    ],
    recommendedAction: 'Rebalance 3-phase load distribution on DT-88 and upgrade Feeder Pillar EP-12 switchgear.'
  },
  {
    id: 'CLU-03',
    title: 'Oakwood Commercial Strip Overflowing Bins & Missed Night Pickups',
    department: 'Sanitation',
    category: 'Waste & Sanitation',
    ward: 'Oakwood District',
    severity: 'High',
    confidence: 90,
    trend: '+25%',
    trendDirection: 'up',
    impactScore: 82,
    status: 'Intervention In Progress',
    summary:
      'Repeated accumulation of uncollected commercial and household waste along Oakwood High Street and side alleys following night-shift route skips.',
    observedEvidence: [
      '6 complaints within 600 meters of Oakwood High Street & Elm Alley over the past 28 days.',
      'Reports cite "compactor truck skipping alley", "dumpsters overflowing by morning", and "foul odor from uncollected restaurant waste".',
      'GPS route logs show Night Shift Route S-09 bypassing Elm Alley on Tuesday/Friday shifts.'
    ],
    hypothesis:
      'Night-shift rear-loader trucks cannot navigate Elm Alley after 9:00 PM due to overnight delivery truck parking, causing crews to mark the stop inaccessible without triggering a morning mini-van sweep.',
    alternativeHypotheses: [
      'Under-provisioned bin capacity following opening of 4 new food establishments on Oakwood Strip.'
    ],
    groupingExplanation: {
      semanticTokens: ['overflowing', 'garbage', 'missed pickup', 'uncollected', 'dumpster', 'alley'],
      spatialSignal: 'Oakwood District commercial perimeter (High St & Elm Alley)',
      temporalSignal: 'Peaks Wednesday & Saturday mornings following Tue/Fri night shifts',
      exclusionNote:
        'Excluded isolated residential bulk-waste request GRV-2026-1036 in Riverview Ward 7.'
    },
    investigationSteps: [
      { id: 'st-8', text: 'Review AVL/GPS telemetry for Sanitation Route S-09 across the last 8 night shifts.', done: true },
      { id: 'st-9', text: 'Audit nocturnal curb obstruction in Elm Alley between 21:00 and 02:00.', done: true },
      { id: 'st-10', text: 'Deploy compact hopper vehicle for early-morning 06:30 AM secondary clearance.', done: true }
    ],
    recommendedAction: 'Assign compact electric waste-collection vehicle to 06:30 AM Oakwood Alley slot and install 2 high-capacity smart compactors.'
  },
  {
    id: 'CLU-04',
    title: 'Central Arterial Road Sub-base Subsidence & Recurring Potholes',
    department: 'Roads & Infrastructure',
    category: 'Road & Pavement Damage',
    ward: 'Central Transit Hub',
    severity: 'Critical',
    confidence: 85,
    trend: '+18%',
    trendDirection: 'up',
    impactScore: 89,
    status: 'Active Systemic Issue',
    summary:
      'Cold-mix asphalt patches near Central Avenue & 9th Junction repeatedly disintegrate within 2 weeks, creating hazardous craters and axle-damaging ruts.',
    observedEvidence: [
      '6 complaints referencing deep potholes, sunken manhole collars, and broken pavement edges along Central Ave (800–1100 block).',
      'Maintenance logs show the exact same 120-meter stretch was patched 3 times in 90 days.',
      'Heavy articulated bus braking occurs directly over this carriageway segment.'
    ],
    hypothesis:
      'Sub-base soil saturation from a weeping storm-culvert joint combined with heavy bus braking shear forces is causing repeated failure of superficial cold-patch repairs.',
    alternativeHypotheses: [
      'Substandard cold-mix bitumen compaction during wet weather patching.'
    ],
    groupingExplanation: {
      semanticTokens: ['pothole', 'crater', 'sunken', 'asphalt', 'broken road', 'patch failed'],
      spatialSignal: 'Central Avenue 800–1100 Block approach to Central Transit Hub',
      temporalSignal: 'Recurrence cycle of 14–18 days post-patching',
      exclusionNote:
        'Kept distinct from Transit schedule complaints in the same ward by separating roadbed structural terminology from bus headway terminology.'
    },
    investigationSteps: [
      { id: 'st-11', text: 'Conduct Ground Penetrating Radar (GPR) scan of sub-base along Central Ave 900 block.', done: false },
      { id: 'st-12', text: 'CCTV inspect adjacent storm culvert C-19 for joint infiltration.', done: false },
      { id: 'st-13', text: 'Schedule full-depth hot-mix mill-and-inlay repair with geogrid reinforcement.', done: false }
    ],
    recommendedAction: 'Seal storm culvert joint C-19 and execute full-depth reinforced asphalt reconstruction instead of surface cold-patching.'
  },
  {
    id: 'CLU-05',
    title: 'Route 42 Feeder Bus Bunching & Morning Peak Delays',
    department: 'Public Transport',
    category: 'Transit & Mobility',
    ward: 'Riverview Ward 7',
    severity: 'Medium',
    confidence: 84,
    trend: '+14%',
    trendDirection: 'up',
    impactScore: 74,
    status: 'Monitoring',
    summary:
      'Commuters on Route 42 between Riverview Ward 7 and Central Hub report 35-minute gaps followed by three buses arriving simultaneously during morning rush hour.',
    observedEvidence: [
      '5 complaints from Riverview Ward 7 commuters citing "no bus for 35 minutes", "three Route 42 buses arriving together", and "overcrowded morning stops".',
      'All reports occur on weekdays between 07:45 AM and 09:15 AM.'
    ],
    hypothesis:
      'Unprotected left-turn bottleneck at Riverview Bridge causes lead bus delay; subsequent buses catch up due to lighter passenger dwell times, creating classic transit bunching.',
    alternativeHypotheses: [
      'Staggered driver shift handover delays at Riverview Depot.'
    ],
    groupingExplanation: {
      semanticTokens: ['bus', 'route 42', 'bunching', 'delayed', 'waiting 35 mins', 'three buses together'],
      spatialSignal: 'Route 42 corridor from Riverview Ward 7 to Central Hub',
      temporalSignal: 'Weekday morning commute window (07:45–09:15)',
      exclusionNote:
        'No unrelated complaints merged.'
    },
    investigationSteps: [
      { id: 'st-14', text: 'Analyze GTFS-Realtime headway variance at Riverview Bridge checkpoint.', done: true },
      { id: 'st-15', text: 'Test 4-minute holding control rule at Riverview Terminal during AM peak.', done: false }
    ],
    recommendedAction: 'Implement active headway dispatch control at Riverview Terminal and signal priority at Riverview Bridge.'
  }
];

const INITIAL_COMPLAINTS = [
  // CLUSTER 1: Northridge Water Supply & Pressure (8 complaints)
  {
    id: 'GRV-2026-1001',
    title: 'Tap runs completely dry by 7:45 AM every morning',
    description:
      'For the past three weeks, our household water supply stops abruptly before 8:00 AM. We barely get enough pressure to fill one bucket before the tap sputters air.',
    category: 'Water Supply & Pressure',
    department: 'Municipal Water Services',
    ward: 'Northridge Sector 4 (Zone-B)',
    date: '2026-11-28',
    status: 'Investigating',
    priority: 'Critical',
    clusterId: 'CLU-01',
    citizenName: 'Ananya Sharma'
  },
  {
    id: 'GRV-2026-1002',
    title: 'Extremely weak trickling shower pressure in Northridge',
    description:
      'Water pressure in Northridge Sector 4 has dropped so low during morning hours that overhead tanks do not fill at all. Only a thin trickle comes out of ground-floor taps.',
    category: 'Water Supply & Pressure',
    department: 'Municipal Water Services',
    ward: 'Northridge Sector 4 (Zone-B)',
    date: '2026-11-26',
    status: 'Investigating',
    priority: 'High',
    clusterId: 'CLU-01',
    citizenName: 'Rohan Mehta'
  },
  {
    id: 'GRV-2026-1003',
    title: 'Municipal water arrives for barely 25 minutes',
    description:
      'Earlier we received steady water for 2 hours each morning. Now the supply window in Zone-B has shrunk to 25 minutes with erratic sputtering.',
    category: 'Water Supply & Pressure',
    department: 'Municipal Water Services',
    ward: 'Northridge Sector 4 (Zone-B)',
    date: '2026-11-24',
    status: 'Open',
    priority: 'Critical',
    clusterId: 'CLU-01',
    citizenName: 'Meera Nair'
  },
  {
    id: 'GRV-2026-1004',
    title: 'Air locks and sputtering pipes in morning supply',
    description:
      'Every morning around 7:15 AM our plumbing shakes with trapped air and zero water flow. Neighbors on Maple Street in Northridge are facing the exact same shortage.',
    category: 'Water Supply & Pressure',
    department: 'Municipal Water Services',
    ward: 'Northridge Sector 4 (Zone-B)',
    date: '2026-11-20',
    status: 'Investigating',
    priority: 'High',
    clusterId: 'CLU-01',
    citizenName: 'David Chen'
  },
  {
    id: 'GRV-2026-1005',
    title: 'Inconsistent water delivery across Northridge Block 4B',
    description:
      'Residents report unpredictable morning water schedules and insufficient line pressure to reach first-floor apartments.',
    category: 'Water Supply & Pressure',
    department: 'Municipal Water Services',
    ward: 'Northridge Sector 4 (Zone-B)',
    date: '2026-11-16',
    status: 'Action Planned',
    priority: 'High',
    clusterId: 'CLU-01',
    citizenName: 'Priya Kulkarni'
  },
  {
    id: 'GRV-2026-1006',
    title: 'Zero water pressure after 7:30 AM in Zone-B',
    description:
      'If we miss the 6:45 AM window, there is no water left in the municipal line for the rest of the morning. Elderly residents are struggling to store water.',
    category: 'Water Supply & Pressure',
    department: 'Municipal Water Services',
    ward: 'Northridge Sector 4 (Zone-B)',
    date: '2026-11-11',
    status: 'Open',
    priority: 'Critical',
    clusterId: 'CLU-01',
    citizenName: 'Harish Verma'
  },
  {
    id: 'GRV-2026-1007',
    title: 'Sudden drop in household tap pressure near 4th Ave',
    description:
      'Pressure gauge at our building inlet dropped from 2.4 bar to under 0.4 bar during morning supply hours in Northridge Sector 4.',
    category: 'Water Supply & Pressure',
    department: 'Municipal Water Services',
    ward: 'Northridge Sector 4 (Zone-B)',
    date: '2026-11-05',
    status: 'Resolved',
    priority: 'Medium',
    clusterId: 'CLU-01',
    citizenName: 'Sarah Jenkins'
  },
  {
    id: 'GRV-2026-1008',
    title: 'Erratic water supply duration in Northridge residential lane',
    description:
      'Supply stops without notice within half an hour of starting. This has been repeating every alternate day since late October.',
    category: 'Water Supply & Pressure',
    department: 'Municipal Water Services',
    ward: 'Northridge Sector 4 (Zone-B)',
    date: '2026-10-29',
    status: 'Resolved',
    priority: 'Medium',
    clusterId: 'CLU-01',
    citizenName: 'Vikram Rao'
  },

  // CLUSTER 2: Eastside Transformer Voltage Dips (7 complaints)
  {
    id: 'GRV-2026-1009',
    title: 'Severe evening voltage drops dimming lights in Eastside',
    description:
      'Between 7:30 PM and 10:00 PM our voltage drops below 170V. LED lights flicker constantly and refrigerators trip repeatedly.',
    category: 'Power & Grid Stability',
    department: 'Electricity Services',
    ward: 'Eastside Industrial Corridor',
    date: '2026-11-29',
    status: 'Open',
    priority: 'High',
    clusterId: 'CLU-02',
    citizenName: 'Karan Malhotra'
  },
  {
    id: 'GRV-2026-1010',
    title: 'Repeated brownouts and router reboots on Eastside Block C',
    description:
      'Every night around 8 PM power dips sharply for several seconds, causing home office equipment and medical concentrators to restart.',
    category: 'Power & Grid Stability',
    department: 'Electricity Services',
    ward: 'Eastside Industrial Corridor',
    date: '2026-11-25',
    status: 'Investigating',
    priority: 'Critical',
    clusterId: 'CLU-02',
    citizenName: 'Nadia Al-Mansoor'
  },
  {
    id: 'GRV-2026-1011',
    title: 'Transformer humming loudly before evening power cutout',
    description:
      'The pole-mounted transformer near Eastside Gate 3 buzzes heavily after sunset and trips the feeder breaker twice a week.',
    category: 'Power & Grid Stability',
    department: 'Electricity Services',
    ward: 'Eastside Industrial Corridor',
    date: '2026-11-21',
    status: 'Investigating',
    priority: 'High',
    clusterId: 'CLU-02',
    citizenName: 'Suresh Pillai'
  },
  {
    id: 'GRV-2026-1012',
    title: 'Unstable single-phase power during evening hours',
    description:
      'One phase in our Eastside apartment block suffers heavy voltage sag every evening while neighboring street lights remain bright.',
    category: 'Power & Grid Stability',
    department: 'Electricity Services',
    ward: 'Eastside Industrial Corridor',
    date: '2026-11-15',
    status: 'Action Planned',
    priority: 'High',
    clusterId: 'CLU-02',
    citizenName: 'Elena Rostova'
  },
  {
    id: 'GRV-2026-1013',
    title: 'Workshop machinery tripping due to evening line sag',
    description:
      'Small fabrication units on Eastside Corridor experience sudden voltage fluctuations after 7 PM.',
    category: 'Power & Grid Stability',
    department: 'Electricity Services',
    ward: 'Eastside Industrial Corridor',
    date: '2026-11-09',
    status: 'Resolved',
    priority: 'Medium',
    clusterId: 'CLU-02',
    citizenName: 'Manoj Tiwari'
  },
  {
    id: 'GRV-2026-1014',
    title: 'Flickering streetlights and low household voltage Eastside',
    description:
      'Entire lane experiences dimming power from 7:15 PM until late night.',
    category: 'Power & Grid Stability',
    department: 'Electricity Services',
    ward: 'Eastside Industrial Corridor',
    date: '2026-11-02',
    status: 'Resolved',
    priority: 'Medium',
    clusterId: 'CLU-02',
    citizenName: 'Fatima Zahra'
  },
  {
    id: 'GRV-2026-1015',
    title: 'Short evening blackouts on Eastside Feeder 3',
    description:
      'Power cuts out for 15-20 minutes around 8:30 PM multiple times this month.',
    category: 'Power & Grid Stability',
    department: 'Electricity Services',
    ward: 'Eastside Industrial Corridor',
    date: '2026-10-25',
    status: 'Resolved',
    priority: 'Low',
    clusterId: 'CLU-02',
    citizenName: 'Arjun Das'
  },

  // CLUSTER 3: Oakwood Overflowing Bins & Missed Night Pickups (6 complaints)
  {
    id: 'GRV-2026-1016',
    title: 'Garbage compactor skipped Elm Alley again last night',
    description:
      'Sanitation truck bypassed Oakwood Elm Alley on Friday night, leaving six commercial bins overflowing onto the pedestrian walkway.',
    category: 'Waste & Sanitation',
    department: 'Sanitation',
    ward: 'Oakwood District',
    date: '2026-11-29',
    status: 'Action Planned',
    priority: 'High',
    clusterId: 'CLU-03',
    citizenName: 'Claire Bennett'
  },
  {
    id: 'GRV-2026-1017',
    title: 'Overflowing commercial dumpsters on Oakwood High Street',
    description:
      'Uncollected food and packaging waste piles up every Wednesday and Saturday morning behind Oakwood market.',
    category: 'Waste & Sanitation',
    department: 'Sanitation',
    ward: 'Oakwood District',
    date: '2026-11-23',
    status: 'Investigating',
    priority: 'High',
    clusterId: 'CLU-03',
    citizenName: 'Tariq Mahmood'
  },
  {
    id: 'GRV-2026-1018',
    title: 'Foul odor and stray animals around uncollected Oakwood bins',
    description:
      'Night-shift waste pickup missed our block twice this week. Garbage bags are spilling into the storm gutter.',
    category: 'Waste & Sanitation',
    department: 'Sanitation',
    ward: 'Oakwood District',
    date: '2026-11-18',
    status: 'Action Planned',
    priority: 'Medium',
    clusterId: 'CLU-03',
    citizenName: 'Sunita Joshi'
  },
  {
    id: 'GRV-2026-1019',
    title: 'Missed nocturnal garbage collection in Oakwood District',
    description:
      'Bins were placed out before 9 PM as instructed, but no collection vehicle entered the alley overnight.',
    category: 'Waste & Sanitation',
    department: 'Sanitation',
    ward: 'Oakwood District',
    date: '2026-11-12',
    status: 'Resolved',
    priority: 'Medium',
    clusterId: 'CLU-03',
    citizenName: 'Lucas Meyer'
  },
  {
    id: 'GRV-2026-1020',
    title: 'Sidewalk blocked by unemptied Oakwood strip containers',
    description:
      'Three consecutive missed pickups on the north end of Oakwood High Street.',
    category: 'Waste & Sanitation',
    department: 'Sanitation',
    ward: 'Oakwood District',
    date: '2026-11-04',
    status: 'Resolved',
    priority: 'Medium',
    clusterId: 'CLU-03',
    citizenName: 'Kavita Deshmukh'
  },
  {
    id: 'GRV-2026-1021',
    title: 'Sanitation truck turning back without emptying Elm Alley bins',
    description:
      'Large compactor truck could not pass parked delivery vans at night and left without servicing our bins.',
    category: 'Waste & Sanitation',
    department: 'Sanitation',
    ward: 'Oakwood District',
    date: '2026-10-27',
    status: 'Resolved',
    priority: 'Low',
    clusterId: 'CLU-03',
    citizenName: 'Rajeshwari Iyer'
  },

  // CLUSTER 4: Central Arterial Road Sub-base Subsidence & Potholes (6 complaints)
  {
    id: 'GRV-2026-1022',
    title: 'Deep crater reopened on Central Ave near 9th Junction',
    description:
      'The pothole patched two weeks ago on Central Avenue has completely caved in again, damaging two car tires during morning traffic.',
    category: 'Road & Pavement Damage',
    department: 'Roads & Infrastructure',
    ward: 'Central Transit Hub',
    date: '2026-11-30',
    status: 'Open',
    priority: 'Critical',
    clusterId: 'CLU-04',
    citizenName: 'Deepak Chawla'
  },
  {
    id: 'GRV-2026-1023',
    title: 'Sinking asphalt and exposed manhole edge on Central Ave',
    description:
      'Road surface approaching Central Transit Hub is subsiding rapidly where heavy buses brake.',
    category: 'Road & Pavement Damage',
    department: 'Roads & Infrastructure',
    ward: 'Central Transit Hub',
    date: '2026-11-22',
    status: 'Investigating',
    priority: 'High',
    clusterId: 'CLU-04',
    citizenName: 'Hannah Abbott'
  },
  {
    id: 'GRV-2026-1024',
    title: 'Cold-mix patch washed out again on 900 block Central Ave',
    description:
      'Temporary gravel/asphalt filling lasted less than 15 days before breaking into loose chunks.',
    category: 'Road & Pavement Damage',
    department: 'Roads & Infrastructure',
    ward: 'Central Transit Hub',
    date: '2026-11-14',
    status: 'Investigating',
    priority: 'High',
    clusterId: 'CLU-04',
    citizenName: 'Gautam Bose'
  },
  {
    id: 'GRV-2026-1025',
    title: 'Severe pavement rutting causing two-wheeler skids',
    description:
      'Uneven sunken trench across the left lane of Central Avenue near Transit Hub.',
    category: 'Road & Pavement Damage',
    department: 'Roads & Infrastructure',
    ward: 'Central Transit Hub',
    date: '2026-11-06',
    status: 'Resolved',
    priority: 'High',
    clusterId: 'CLU-04',
    citizenName: 'Nitin Gadgil'
  },
  {
    id: 'GRV-2026-1026',
    title: 'Recurring pothole cluster outside Central Bus Bay 2',
    description:
      'Third time reporting the same broken road section this autumn.',
    category: 'Road & Pavement Damage',
    department: 'Roads & Infrastructure',
    ward: 'Central Transit Hub',
    date: '2026-10-30',
    status: 'Resolved',
    priority: 'Medium',
    clusterId: 'CLU-04',
    citizenName: 'Ayesha Siddiqui'
  },
  {
    id: 'GRV-2026-1027',
    title: 'Damaged roadbed and water seepage from pavement crack',
    description:
      'Water seeps up through cracks in Central Ave asphalt even on dry days, softening the road.',
    category: 'Road & Pavement Damage',
    department: 'Roads & Infrastructure',
    ward: 'Central Transit Hub',
    date: '2026-10-21',
    status: 'Resolved',
    priority: 'Medium',
    clusterId: 'CLU-04',
    citizenName: 'Peter O’Connor'
  },

  // CLUSTER 5: Route 42 Feeder Bus Bunching (5 complaints)
  {
    id: 'GRV-2026-1028',
    title: 'Waited 38 minutes for Route 42 then three buses arrived together',
    description:
      'Morning commute from Riverview Ward 7 is completely unreliable. Huge gap in service followed by three bumper-to-bumper Route 42 buses.',
    category: 'Transit & Mobility',
    department: 'Public Transport',
    ward: 'Riverview Ward 7',
    date: '2026-11-27',
    status: 'Open',
    priority: 'Medium',
    clusterId: 'CLU-05',
    citizenName: 'Sneha Kapoor'
  },
  {
    id: 'GRV-2026-1029',
    title: 'Severe morning overcrowding on Route 42 feeder line',
    description:
      'Because buses bunch up at Riverview Bridge, the lead bus is dangerously packed while two empty buses trail right behind it.',
    category: 'Transit & Mobility',
    department: 'Public Transport',
    ward: 'Riverview Ward 7',
    date: '2026-11-19',
    status: 'Investigating',
    priority: 'Medium',
    clusterId: 'CLU-05',
    citizenName: 'Mohammed Farooq'
  },
  {
    id: 'GRV-2026-1030',
    title: 'Route 42 morning schedule breakdown in Riverview',
    description:
      '8:00 AM and 8:15 AM departures never arrive on time; commuters miss train connections at Central Hub.',
    category: 'Transit & Mobility',
    department: 'Public Transport',
    ward: 'Riverview Ward 7',
    date: '2026-11-10',
    status: 'Resolved',
    priority: 'Medium',
    clusterId: 'CLU-05',
    citizenName: 'Tanya Roy'
  },
  {
    id: 'GRV-2026-1031',
    title: 'Irregular bus headways on Riverview Ward 7 loop',
    description:
      '30+ minute morning waits despite published 10-minute frequency on Route 42.',
    category: 'Transit & Mobility',
    department: 'Public Transport',
    ward: 'Riverview Ward 7',
    date: '2026-11-01',
    status: 'Resolved',
    priority: 'Low',
    clusterId: 'CLU-05',
    citizenName: 'Kunal Shah'
  },
  {
    id: 'GRV-2026-1032',
    title: 'Bunched Route 42 buses skipping stop due to full lead bus',
    description:
      'Lead bus bypassed Riverview Stop 4 while trailing buses were half empty.',
    category: 'Transit & Mobility',
    department: 'Public Transport',
    ward: 'Riverview Ward 7',
    date: '2026-10-23',
    status: 'Resolved',
    priority: 'Low',
    clusterId: 'CLU-05',
    citizenName: 'Grace Lin'
  },

  // ISOLATED / UNCLUSTERED / INSUFFICIENT EVIDENCE COMPLAINTS (4 complaints)
  {
    id: 'GRV-2026-1033',
    title: 'Stagnant rainwater pooling near Northridge Park storm drain',
    description:
      'Fallen autumn leaves clogged the roadside storm grate outside Northridge Park Gate 2, causing surface water to pool after yesterday’s rain.',
    category: 'Civic Permits & Drainage',
    department: 'Public Administration',
    ward: 'Northridge Sector 4 (Zone-B)',
    date: '2026-11-28',
    status: 'Open',
    priority: 'Low',
    clusterId: null,
    citizenName: 'alok.nair@civicmail.org'
  },
  {
    id: 'GRV-2026-1034',
    title: 'Delayed trade license renewal portal acknowledgment',
    description:
      'Submitted online municipal trade license renewal #TL-8841 ten days ago; payment receipt generated but certificate status still shows pending verification.',
    category: 'Civic Permits & Drainage',
    department: 'Public Administration',
    ward: 'Central Transit Hub',
    date: '2026-11-25',
    status: 'Resolved',
    priority: 'Low',
    clusterId: null,
    citizenName: 'Rameshwaram Traders'
  },
  {
    id: 'GRV-2026-1035',
    title: 'Damaged streetlight pole after minor fender bender in Riverview',
    description:
      'A delivery van backed into streetlight pole #RV-19 on Riverview Promenade, tilting the fixture.',
    category: 'Power & Grid Stability',
    department: 'Electricity Services',
    ward: 'Riverview Ward 7',
    date: '2026-11-21',
    status: 'Resolved',
    priority: 'Medium',
    clusterId: null,
    citizenName: 'Divya Menon'
  },
  {
    id: 'GRV-2026-1036',
    title: 'Single fallen oak branch blocking Oakwood Park jogging path',
    description:
      'Wind gust snapped a medium tree limb across the inner jogging trail in Oakwood Park.',
    category: 'Civic Permits & Drainage',
    department: 'Public Administration',
    ward: 'Oakwood District',
    date: '2026-11-17',
    status: 'Resolved',
    priority: 'Low',
    clusterId: null,
    citizenName: 'Sanjay Kulkarni'
  }
];

const INITIAL_INTERVENTIONS = [
  {
    id: 'INT-201',
    clusterId: 'CLU-03',
    title: '06:30 AM Compact Hopper Sweep & Smart Compactor Deployment (Oakwood Strip)',
    problemAddressed:
      'Night-shift rear-loader trucks blocked by delivery vehicles in Elm Alley causing repeated missed pickups.',
    recommendedAction:
      'Deploy compact electric hopper vehicle at 06:30 AM for Elm Alley clearance and install 2 high-capacity sealed smart compactors on Oakwood High St.',
    expectedImpact: 'Projected 65–75% reduction in missed-pickup and overflowing bin complaints within 3 weeks.',
    priority: 'High',
    department: 'Sanitation',
    status: 'Completed',
    createdDate: '2026-11-05',
    targetReviewDate: '2026-12-05',
    outcomeNotes:
      'Compact hopper deployed Nov 12. Weekly overflow reports dropped from 4/week to 1/week. Final compactor sensor calibration underway.',
    impactMetrics: {
      beforeWeeklyAvg: 4.2,
      afterWeeklyAvg: 1.1,
      percentChange: -74,
      weeklySeries: [
        { week: 'W1 (Pre)', complaints: 4, post: null },
        { week: 'W2 (Pre)', complaints: 5, post: null },
        { week: 'W3 (Pre)', complaints: 4, post: null },
        { week: 'W4 (Deploy)', complaints: 3, post: 3 },
        { week: 'W5 (Post)', complaints: null, post: 1 },
        { week: 'W6 (Post)', complaints: null, post: 1 }
      ]
    }
  },
  {
    id: 'INT-202',
    clusterId: 'CLU-01',
    title: 'PRV-14 Valve Overhaul & Zone-B Morning Booster Rebalancing',
    problemAddressed:
      'Severe morning pressure starvation (06:30–09:00 AM) affecting 8+ households in Northridge Sector 4.',
    recommendedAction:
      'Replace ruptured diaphragm in Pressure Reducing Valve PRV-14 at Maple & 4th Ave and extend Zone-B booster pump high-pressure ramp by 45 minutes.',
    expectedImpact: 'Restore baseline 2.2 bar morning line pressure and eliminate dry-tap complaints in Zone-B.',
    priority: 'Critical',
    department: 'Municipal Water Services',
    status: 'In Progress',
    createdDate: '2026-11-22',
    targetReviewDate: '2026-12-10',
    outcomeNotes:
      'Telemetry loggers installed Nov 25 confirming pressure drop from 2.3 bar to 0.35 bar at 07:10 AM. Valve replacement crew scheduled.',
    impactMetrics: {
      beforeWeeklyAvg: 3.5,
      afterWeeklyAvg: 1.8,
      percentChange: -49,
      weeklySeries: [
        { week: 'W1 (Pre)', complaints: 3, post: null },
        { week: 'W2 (Pre)', complaints: 4, post: null },
        { week: 'W3 (Pre)', complaints: 4, post: null },
        { week: 'W4 (Telemetry)', complaints: 3, post: 2 },
        { week: 'W5 (Target)', complaints: null, post: 1 },
        { week: 'W6 (Target)', complaints: null, post: 0 }
      ]
    }
  },
  {
    id: 'INT-203',
    clusterId: 'CLU-02',
    title: '3-Phase Load Balancing on Transformer DT-88 & Evening Peak Audit',
    problemAddressed:
      'Recurring evening voltage sags (165V) and breaker trips on Eastside Corridor Feeder F-03.',
    recommendedAction:
      'Redistribute overloaded Phase-B commercial connections across Phases A & C on Transformer DT-88 and inspect Feeder Pillar EP-12.',
    expectedImpact: 'Stabilize evening voltage within 220V ± 5% tolerance and prevent recurring brownouts.',
    priority: 'High',
    department: 'Electricity Services',
    status: 'Approved',
    createdDate: '2026-11-26',
    targetReviewDate: '2026-12-15',
    outcomeNotes: 'Work order approved by Chief Grid Engineer; night shutdown window coordinated with Eastside businesses.',
    impactMetrics: {
      beforeWeeklyAvg: 2.8,
      afterWeeklyAvg: 0.9,
      percentChange: -68,
      weeklySeries: [
        { week: 'W1 (Pre)', complaints: 3, post: null },
        { week: 'W2 (Pre)', complaints: 2, post: null },
        { week: 'W3 (Pre)', complaints: 3, post: null },
        { week: 'W4 (Approved)', complaints: 3, post: null },
        { week: 'W5 (Proj)', complaints: null, post: 1 },
        { week: 'W6 (Proj)', complaints: null, post: 0 }
      ]
    }
  },
  {
    id: 'INT-204',
    clusterId: 'CLU-04',
    title: 'Storm Culvert C-19 Joint Sealing & Full-Depth Reinforced Inlay (Central Ave)',
    problemAddressed:
      'Repeated 14-day failure of cold-mix asphalt patches due to sub-base water infiltration and bus braking loads.',
    recommendedAction:
      'Seal leaking storm culvert C-19 joint beneath Central Ave 900 block and execute full-depth hot-mix mill-and-inlay with geogrid reinforcement.',
    expectedImpact: 'Eliminate recurring pothole formation for 36+ months and reduce emergency patching spend by 80%.',
    priority: 'Critical',
    department: 'Roads & Infrastructure',
    status: 'Proposed',
    createdDate: '2026-11-30',
    targetReviewDate: '2026-12-20',
    outcomeNotes: 'Awaiting budget sign-off for weekend lane closure and GPR sub-base scan.',
    impactMetrics: {
      beforeWeeklyAvg: 2.2,
      afterWeeklyAvg: 0.3,
      percentChange: -86,
      weeklySeries: [
        { week: 'W1 (Pre)', complaints: 2, post: null },
        { week: 'W2 (Pre)', complaints: 2, post: null },
        { week: 'W3 (Pre)', complaints: 3, post: null },
        { week: 'W4 (Proposed)', complaints: 2, post: null },
        { week: 'W5 (Proj)', complaints: null, post: 0 },
        { week: 'W6 (Proj)', complaints: null, post: 0 }
      ]
    }
  }
];

// ============================================================================
// 2. MODULAR AI ANALYSIS ENGINE (SUPPORTS LIVE GEMINI API + LOCAL SIMULATION)
// ============================================================================

const PRESET_TEST_COMPLAINTS = [
  {
    label: 'Northridge Morning Water Drop',
    title: 'Very weak water trickle and air in pipes at 7:30 AM',
    description:
      'Our tap in Northridge Sector 4 barely dribbles water after 7:15 AM and sputters air for 20 minutes before stopping completely.',
    ward: 'Northridge Sector 4 (Zone-B)',
    citizenName: 'Rohan Kulkarni'
  },
  {
    label: 'Eastside Evening Power Flicker',
    title: 'Lights dimming and AC compressor tripping every evening',
    description:
      'Voltage drops severely around 8 PM on Eastside Industrial Corridor causing appliances to restart and lights to flicker.',
    ward: 'Eastside Industrial Corridor',
    citizenName: 'Meenakshi Iyer'
  },
  {
    label: 'Isolated Park Bench Damage',
    title: 'Broken wooden slats on bench near Riverview Pier',
    description:
      'One public seating bench facing the river near Riverview Pier has two cracked wooden planks that need carpentry repair.',
    ward: 'Riverview Ward 7',
    citizenName: 'Siddharth Sen'
  }
];

/**
 * Modular Complaint Analysis Engine.
 * Uses Gemini API (`gemini-3-flash-preview`) with structured JSON schema if an API key is configured;
 * otherwise runs a transparent, deterministic semantic + spatial-temporal rule engine clearly labeled as simulated.
 */
async function analyzeComplaintEngine({ title, description, ward, existingComplaints, clusters, apiKey }) {
  const cleanKey = (apiKey || '').trim();

  // 1. LIVE GEMINI API PATH (when user provides an optional Gemini API key)
  if (cleanKey) {
    try {
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${cleanKey}`;
      const clusterContext = clusters.map((c) => ({
        id: c.id,
        title: c.title,
        department: c.department,
        ward: c.ward,
        summary: c.summary
      }));
      const sampleComplaints = existingComplaints.slice(0, 18).map((c) => ({
        id: c.id,
        title: c.title,
        ward: c.ward,
        clusterId: c.clusterId
      }));

      const prompt = `Analyze this incoming municipal grievance and map it against existing clusters and records.
New Complaint:
Title: "${title}"
Description: "${description}"
Ward/Zone: "${ward}"

Existing Clusters: ${JSON.stringify(clusterContext)}
Recent Complaints: ${JSON.stringify(sampleComplaints)}

Rules:
- Distinguish observed evidence from root-cause hypothesis.
- Do NOT merge into a cluster if it only shares a generic word without matching underlying systemic failure and zone.
- If insufficient evidence for a systemic cluster, set matchedClusterId to null.`;

      const payload = {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              category: { type: 'STRING' },
              department: { type: 'STRING' },
              priority: { type: 'STRING' },
              shortSummary: { type: 'STRING' },
              matchedClusterId: { type: 'STRING', nullable: true },
              similarComplaintIds: { type: 'ARRAY', items: { type: 'STRING' } },
              similarityScore: { type: 'NUMBER' },
              likelyRootCause: { type: 'STRING' },
              evidenceSignals: { type: 'ARRAY', items: { type: 'STRING' } },
              confidence: { type: 'NUMBER' },
              recommendedAction: { type: 'STRING' },
              insufficientEvidence: { type: 'BOOLEAN' }
            }
          }
        }
      };

      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const parsed = JSON.parse(rawText);
          return {
            engineMode: 'LIVE_GEMINI_API',
            category: parsed.category || 'Civic Permits & Drainage',
            department: parsed.department || 'Public Administration',
            priority: PRIORITIES.includes(parsed.priority) ? parsed.priority : 'Medium',
            shortSummary: parsed.shortSummary || title,
            matchedClusterId: parsed.matchedClusterId || null,
            similarComplaintIds: parsed.similarComplaintIds || [],
            similarityScore: parsed.similarityScore || 78,
            likelyRootCause: parsed.likelyRootCause || 'Requires field verification.',
            evidenceSignals: parsed.evidenceSignals || ['Analyzed via Gemini 3 Flash structured reasoning'],
            confidence: parsed.confidence || 82,
            recommendedAction: parsed.recommendedAction || 'Assign to ward inspector for triage.',
            insufficientEvidence: Boolean(parsed.insufficientEvidence || !parsed.matchedClusterId)
          };
        }
      }
    } catch (err) {
      // Fall back gracefully to local deterministic intelligence engine
    }
  }

  // 2. DETERMINISTIC LOCAL DEMO INTELLIGENCE ENGINE (Zero external dependency)
  await new Promise((r) => setTimeout(r, 650)); // realistic processing beat
  const text = `${title} ${description}`.toLowerCase();

  const rules = [
    {
      clusterId: 'CLU-01',
      department: 'Municipal Water Services',
      category: 'Water Supply & Pressure',
      keywords: ['water', 'pressure', 'tap', 'dry', 'trickle', 'trickling', 'dribble', 'sputter', 'sputtering', 'supply', 'pipe', 'shower'],
      antiKeywords: ['rainwater', 'storm drain', 'puddle', 'sewage'],
      wardMatch: 'Northridge',
      priority: 'Critical',
      likelyRootCause:
        'Hypothesis: Localized pressure head loss downstream of Northridge Booster Station (suspected PRV-14 valve restriction during 06:30–09:00 AM peak demand).',
      recommendedAction: 'Link to Cluster CLU-01 and include address in PRV-14 hydraulic pressure telemetry check.'
    },
    {
      clusterId: 'CLU-02',
      department: 'Electricity Services',
      category: 'Power & Grid Stability',
      keywords: ['voltage', 'power', 'dimming', 'flicker', 'flickering', 'brownout', 'transformer', 'outage', 'blackout', 'tripping', 'electric'],
      antiKeywords: ['pole', 'fender bender', 'hit'],
      wardMatch: 'Eastside',
      priority: 'High',
      likelyRootCause:
        'Hypothesis: Evening peak phase imbalance and thermal overload on Eastside Distribution Transformer DT-88.',
      recommendedAction: 'Link to Cluster CLU-02 and log voltage sag timestamp for DT-88 phase-load audit.'
    },
    {
      clusterId: 'CLU-03',
      department: 'Sanitation',
      category: 'Waste & Sanitation',
      keywords: ['garbage', 'bin', 'bins', 'dumpster', 'trash', 'waste', 'pickup', 'overflow', 'overflowing', 'sanitation', 'odor', 'compactor'],
      antiKeywords: [],
      wardMatch: 'Oakwood',
      priority: 'High',
      likelyRootCause:
        'Hypothesis: Night-shift compactor route obstruction caused by overnight commercial delivery parking in Oakwood alleys.',
      recommendedAction: 'Link to Cluster CLU-03 and route 06:30 AM compact hopper sweep to clear overflow.'
    },
    {
      clusterId: 'CLU-04',
      department: 'Roads & Infrastructure',
      category: 'Road & Pavement Damage',
      keywords: ['pothole', 'asphalt', 'road', 'crater', 'pavement', 'sinking', 'subsidence', 'rut', 'manhole', 'patch'],
      antiKeywords: [],
      wardMatch: 'Central',
      priority: 'High',
      likelyRootCause:
        'Hypothesis: Sub-base moisture infiltration from leaking culvert C-19 weakening cold-mix asphalt patches under heavy bus braking.',
      recommendedAction: 'Link to Cluster CLU-04 and mark coordinates for full-depth reinforced inlay.'
    },
    {
      clusterId: 'CLU-05',
      department: 'Public Transport',
      category: 'Transit & Mobility',
      keywords: ['bus', 'route 42', 'bunching', 'headway', 'commute', 'stop', 'transit', 'overcrowded', 'delay'],
      antiKeywords: [],
      wardMatch: 'Riverview',
      priority: 'Medium',
      likelyRootCause:
        'Hypothesis: Morning peak bottleneck at Riverview Bridge causing headway collapse and bus bunching on Route 42.',
      recommendedAction: 'Link to Cluster CLU-05 and include in Route 42 terminal dispatch holding trial.'
    }
  ];

  let bestRule = null;
  let bestScore = 0;

  for (const rule of rules) {
    const hasAnti = rule.antiKeywords.some((ak) => text.includes(ak));
    if (hasAnti) continue;

    const matchedKeywords = rule.keywords.filter((kw) => text.includes(kw));
    const wardBonus = ward.toLowerCase().includes(rule.wardMatch.toLowerCase()) ? 2.5 : 0;
    const score = matchedKeywords.length + wardBonus;

    if (matchedKeywords.length >= 1 && score > bestScore) {
      bestScore = score;
      bestRule = { ...rule, matchedKeywords, wardMatched: wardBonus > 0 };
    }
  }

  // Determine if there is sufficient systemic evidence to attach to a cluster
  const isClusterMatch = bestRule && (bestRule.matchedKeywords.length >= 2 || (bestRule.matchedKeywords.length >= 1 && bestRule.wardMatched));

  if (isClusterMatch) {
    const related = existingComplaints
      .filter((c) => c.clusterId === bestRule.clusterId)
      .slice(0, 4)
      .map((c) => c.id);

    const confidence = Math.min(94, Math.round(68 + bestRule.matchedKeywords.length * 5 + (bestRule.wardMatched ? 10 : 0)));

    return {
      engineMode: 'SIMULATED_LOCAL_ENGINE',
      category: bestRule.category,
      department: bestRule.department,
      priority: bestRule.priority,
      shortSummary: `${title} — Matched recurring pattern in ${ward}.`,
      matchedClusterId: bestRule.clusterId,
      similarComplaintIds: related,
      similarityScore: confidence,
      likelyRootCause: bestRule.likelyRootCause,
      evidenceSignals: [
        `Semantic symptom match: [${bestRule.matchedKeywords.slice(0, 4).join(', ')}]`,
        bestRule.wardMatched
          ? `Spatial correlation confirmed in ${ward}`
          : `Cross-zone symptom similarity detected (${ward})`,
        `Corroborated by ${related.length} active records in cluster ${bestRule.clusterId}`
      ],
      confidence,
      recommendedAction: bestRule.recommendedAction,
      insufficientEvidence: false
    };
  }

  // Insufficient evidence / isolated incident path
  let fallbackDept = 'Public Administration';
  let fallbackCat = 'Civic Permits & Drainage';
  if (text.includes('water') || text.includes('pipe')) {
    fallbackDept = 'Municipal Water Services';
    fallbackCat = 'Water Supply & Pressure';
  } else if (text.includes('light') || text.includes('electric') || text.includes('wire')) {
    fallbackDept = 'Electricity Services';
    fallbackCat = 'Power & Grid Stability';
  } else if (text.includes('road') || text.includes('footpath') || text.includes('pothole')) {
    fallbackDept = 'Roads & Infrastructure';
    fallbackCat = 'Road & Pavement Damage';
  } else if (text.includes('garbage') || text.includes('drain')) {
    fallbackDept = 'Sanitation';
    fallbackCat = 'Waste & Sanitation';
  }

  return {
    engineMode: 'SIMULATED_LOCAL_ENGINE',
    category: fallbackCat,
    department: fallbackDept,
    priority: 'Low',
    shortSummary: `${title} — Logged as isolated incident (insufficient cluster evidence).`,
    matchedClusterId: null,
    similarComplaintIds: [],
    similarityScore: 34,
    likelyRootCause:
      'Insufficient Evidence for Systemic Root Cause: Single isolated report without corroborating spatial or temporal pattern. Avoided false-positive merging.',
    evidenceSignals: [
      `Location logged: ${ward}`,
      'Fewer than 2 corroborating reports with matching failure mechanism',
      'Retained as standalone ticket to prevent keyword-only clustering noise'
    ],
    confidence: 42,
    recommendedAction: 'Route to standard ward maintenance queue; re-evaluate if 2+ similar reports appear within 14 days.',
    insufficientEvidence: true
  };
}

// ============================================================================
// 3. REUSABLE UI & DATA VISUALIZATION COMPONENTS
// ============================================================================

const SeverityBadge = ({ level }) => {
  const styles = {
    Critical: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    High: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    Medium: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    Low: 'bg-slate-500/15 text-slate-300 border-slate-500/30'
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[level] || styles.Medium}`}>
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          level === 'Critical'
            ? 'bg-rose-400 animate-pulse'
            : level === 'High'
            ? 'bg-amber-400'
            : level === 'Medium'
            ? 'bg-cyan-400'
            : 'bg-slate-400'
        }`}
      />
      {level}
    </span>
  );
};

const StatusBadge = ({ status }) => {
  const styles = {
    Open: 'bg-rose-500/10 text-rose-300 border-rose-500/25',
    Investigating: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    'Action Planned': 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    Resolved: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    Proposed: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
    Approved: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    'In Progress': 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    Completed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${styles[status] || styles.Open}`}>
      {status}
    </span>
  );
};

// Custom Responsive SVG Area/Line Trend Chart
const VolumeTrendChart = ({ complaints }) => {
  const [hoverIdx, setHoverIdx] = useState(null);

  const series = useMemo(() => {
    const buckets = [
      { label: 'Oct 21–27', start: '2026-10-21', end: '2026-10-27' },
      { label: 'Oct 28–Nov 3', start: '2026-10-28', end: '2026-11-03' },
      { label: 'Nov 4–10', start: '2026-11-04', end: '2026-11-10' },
      { label: 'Nov 11–17', start: '2026-11-11', end: '2026-11-17' },
      { label: 'Nov 18–24', start: '2026-11-18', end: '2026-11-24' },
      { label: 'Nov 25–Dec 1', start: '2026-11-25', end: '2026-12-05' }
    ];

    return buckets.map((b) => {
      const inRange = complaints.filter((c) => c.date >= b.start && c.date <= b.end);
      const recurring = inRange.filter((c) => Boolean(c.clusterId));
      return {
        label: b.label,
        total: inRange.length,
        recurring: recurring.length
      };
    });
  }, [complaints]);

  const maxVal = Math.max(10, ...series.map((s) => s.total));
  const width = 560;
  const height = 210;
  const padL = 32;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const getX = (i) => padL + (i / Math.max(1, series.length - 1)) * chartW;
  const getY = (val) => padT + chartH - (val / maxVal) * chartH;

  const totalPoints = series.map((s, i) => `${getX(i)},${getY(s.total)}`).join(' ');
  const recurringPoints = series.map((s, i) => `${getX(i)},${getY(s.recurring)}`).join(' ');
  const totalArea = `${padL},${padT + chartH} ${totalPoints} ${getX(series.length - 1)},${padT + chartH}`;
  const recurringArea = `${padL},${padT + chartH} ${recurringPoints} ${getX(series.length - 1)},${padT + chartH}`;

  return (
    <div className="relative w-full">
      <div className="flex items-center justify-between mb-3 text-xs">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-sm bg-cyan-400" />
            Total Complaints
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-sm bg-violet-400" />
            Systemic Cluster-Linked
          </span>
        </div>
        {hoverIdx !== null && series[hoverIdx] && (
          <div className="font-mono text-xs bg-slate-800/90 border border-slate-700 px-2.5 py-1 rounded text-slate-200">
            {series[hoverIdx].label}: <span className="text-cyan-400 font-semibold">{series[hoverIdx].total}</span> total /{' '}
            <span className="text-violet-400 font-semibold">{series[hoverIdx].recurring}</span> systemic
          </div>
        )}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-52 overflow-visible">
        <defs>
          <linearGradient id="gradTotal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="gradRecurring" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((t, idx) => {
          const y = padT + chartH * (1 - t);
          return (
            <g key={idx}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#1E293B" strokeDasharray="3 3" />
              <text x={padL - 8} y={y + 4} textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
                {Math.round(maxVal * t)}
              </text>
            </g>
          );
        })}

        <polygon points={totalArea} fill="url(#gradTotal)" />
        <polygon points={recurringArea} fill="url(#gradRecurring)" />

        <polyline fill="none" stroke="#06B6D4" strokeWidth="2.5" points={totalPoints} />
        <polyline fill="none" stroke="#8B5CF6" strokeWidth="2.5" strokeDasharray="5 3" points={recurringPoints} />

        {series.map((s, i) => {
          const cx = getX(i);
          const cyTotal = getY(s.total);
          const cyRec = getY(s.recurring);
          return (
            <g
              key={s.label}
              className="cursor-pointer"
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
            >
              <rect x={cx - 28} y={padT} width={56} height={chartH} fill="transparent" />
              {hoverIdx === i && (
                <line x1={cx} y1={padT} x2={cx} y2={padT + chartH} stroke="#334155" strokeWidth="1" />
              )}
              <circle cx={cx} cy={cyTotal} r={hoverIdx === i ? 5 : 3.5} fill="#090D16" stroke="#06B6D4" strokeWidth="2.2" />
              <circle cx={cx} cy={cyRec} r={hoverIdx === i ? 5 : 3.5} fill="#090D16" stroke="#8B5CF6" strokeWidth="2.2" />
              <text x={cx} y={height - 10} textAnchor="middle" className="fill-slate-400 text-[10px] font-mono">
                {s.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

// Donut Ring Chart for Category Distribution
const CategoryDonutChart = ({ complaints }) => {
  const colors = ['#06B6D4', '#8B5CF6', '#10B981', '#F59E0B', '#F43F5E', '#64748B'];

  const items = useMemo(() => {
    const counts = {};
    complaints.forEach((c) => {
      counts[c.category] = (counts[c.category] || 0) + 1;
    });
    const total = Math.max(1, complaints.length);
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count], idx) => ({
        name,
        count,
        pct: Math.round((count / total) * 100),
        color: colors[idx % colors.length]
      }));
  }, [complaints]);

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  let accumulatedPct = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 140 140" className="w-36 h-36 -rotate-90">
          <circle cx="70" cy="70" r={radius} fill="transparent" stroke="#1E293B" strokeWidth="16" />
          {items.map((item) => {
            const strokeDasharray = `${(item.pct / 100) * circumference} ${circumference}`;
            const strokeDashoffset = -((accumulatedPct / 100) * circumference);
            accumulatedPct += item.pct;
            return (
              <circle
                key={item.name}
                cx="70"
                cy="70"
                r={radius}
                fill="transparent"
                stroke={item.color}
                strokeWidth="16"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-bold text-white font-mono">{complaints.length}</span>
          <span className="text-[10px] uppercase tracking-wider text-slate-400">Records</span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2">
        {items.map((item) => (
          <div key={item.name} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
              <span className="text-slate-300 truncate">{item.name}</span>
            </div>
            <div className="flex items-center gap-2 font-mono shrink-0">
              <span className="text-white font-semibold">{item.count}</span>
              <span className="text-slate-500 w-9 text-right">{item.pct}%</span>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-xs text-slate-500">No complaints match active filters.</p>}
      </div>
    </div>
  );
};

// ============================================================================
// 4. MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  // Persistent State Initialization
  const [complaints, setComplaints] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.COMPLAINTS);
      return saved ? JSON.parse(saved) : INITIAL_COMPLAINTS;
    } catch {
      return INITIAL_COMPLAINTS;
    }
  });

  const [clusters, setClusters] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CLUSTERS);
      return saved ? JSON.parse(saved) : INITIAL_CLUSTERS;
    } catch {
      return INITIAL_CLUSTERS;
    }
  });

  const [interventions, setInterventions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.INTERVENTIONS);
      return saved ? JSON.parse(saved) : INITIAL_INTERVENTIONS;
    } catch {
      return INITIAL_INTERVENTIONS;
    }
  });

  const [apiKey, setApiKey] = useState(() => localStorage.getItem(STORAGE_KEYS.API_KEY) || '');

  // Save changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.COMPLAINTS, JSON.stringify(complaints));
    } catch {}
  }, [complaints]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CLUSTERS, JSON.stringify(clusters));
    } catch {}
  }, [clusters]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.INTERVENTIONS, JSON.stringify(interventions));
    } catch {}
  }, [interventions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.API_KEY, apiKey);
    } catch {}
  }, [apiKey]);

  // Navigation & Global UI State
  const [activeTab, setActiveTab] = useState('overview'); // overview | complaints | intelligence | prevention | reports
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showEngineModal, setShowEngineModal] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // Dashboard Filter State
  const [dateRangeFilter, setDateRangeFilter] = useState('all'); // all | 7d | 30d
  const [deptFilter, setDeptFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  // Complaints Workspace State
  const [complaintStatusFilter, setComplaintStatusFilter] = useState('All');
  const [complaintSort, setComplaintSort] = useState('date-desc');
  const [selectedComplaintId, setSelectedComplaintId] = useState(null);
  const [editingComplaint, setEditingComplaint] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [showIntakeModal, setShowIntakeModal] = useState(false);

  // Intake Form & AI Analysis State
  const [intakeForm, setIntakeForm] = useState({
    title: '',
    description: '',
    ward: 'Northridge Sector 4 (Zone-B)',
    citizenName: ''
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisPreview, setAnalysisPreview] = useState(null);
  const [intakeError, setIntakeError] = useState('');

  // Root Cause Intelligence Workspace State
  const [selectedClusterId, setSelectedClusterId] = useState('CLU-01');
  const [selectedCausalNode, setSelectedCausalNode] = useState('hypothesis'); // records | pattern | hypothesis | action

  // Prevention Center State
  const [preventionStatusTab, setPreventionStatusTab] = useState('All');
  const [selectedInterventionId, setSelectedInterventionId] = useState('INT-201');
  const [showNewInterventionModal, setShowNewInterventionModal] = useState(false);
  const [newInterventionForm, setNewInterventionForm] = useState({
    clusterId: 'CLU-01',
    title: '',
    problemAddressed: '',
    recommendedAction: '',
    expectedImpact: '',
    priority: 'High',
    targetReviewDate: '2026-12-22'
  });

  // Guided Hackathon Walkthrough State (0 = inactive, 1..5 = active step)
  const [walkthroughStep, setWalkthroughStep] = useState(0);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3600);
  };

  // Reset Demo Data Handler
  const handleResetDemoData = () => {
    setComplaints(INITIAL_COMPLAINTS);
    setClusters(INITIAL_CLUSTERS);
    setInterventions(INITIAL_INTERVENTIONS);
    localStorage.removeItem(STORAGE_KEYS.COMPLAINTS);
    localStorage.removeItem(STORAGE_KEYS.CLUSTERS);
    localStorage.removeItem(STORAGE_KEYS.INTERVENTIONS);
    setShowProfileMenu(false);
    showToast('Demo dataset restored to initial 36 municipal records & 5 clusters.');
  };

  // ==========================================================================
  // DERIVED ANALYTICS & FILTERED DATASETS (100% LIVE COMPUTED)
  // ==========================================================================

  const filteredDashboardComplaints = useMemo(() => {
    const refDate = new Date('2026-12-01T23:59:59');
    return complaints.filter((c) => {
      if (deptFilter !== 'All' && c.department !== deptFilter) return false;
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (priorityFilter !== 'All' && c.priority !== priorityFilter) return false;
      if (dateRangeFilter !== 'all') {
        const cDate = new Date(c.date);
        const diffDays = (refDate - cDate) / (1000 * 60 * 60 * 24);
        if (dateRangeFilter === '7d' && diffDays > 7) return false;
        if (dateRangeFilter === '30d' && diffDays > 30) return false;
      }
      if (globalSearch.trim()) {
        const q = globalSearch.toLowerCase();
        const hay = `${c.id} ${c.title} ${c.description} ${c.ward} ${c.department}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [complaints, deptFilter, categoryFilter, priorityFilter, dateRangeFilter, globalSearch]);

  const dashboardKPIs = useMemo(() => {
    const total = filteredDashboardComplaints.length;
    const resolved = filteredDashboardComplaints.filter((c) => c.status === 'Resolved').length;
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

    const linkedComplaints = filteredDashboardComplaints.filter((c) => Boolean(c.clusterId));
    const activeClusterIds = new Set(linkedComplaints.map((c) => c.clusterId));
    const systemicShare = total > 0 ? Math.round((linkedComplaints.length / total) * 100) : 0;

    const highCritical = filteredDashboardComplaints.filter(
      (c) => (c.priority === 'Critical' || c.priority === 'High') && c.status !== 'Resolved'
    ).length;

    // Deterministic avg resolution time derived from resolved records
    const resolvedItems = filteredDashboardComplaints.filter((c) => c.status === 'Resolved');
    const avgDays =
      resolvedItems.length > 0
        ? (
            resolvedItems.reduce((acc, item, idx) => acc + (item.priority === 'Critical' ? 2.4 : item.priority === 'High' ? 3.8 : 5.1 + (idx % 3) * 0.4), 0) /
            resolvedItems.length
          ).toFixed(1)
        : '0.0';

    return {
      total,
      resolved,
      resolutionRate,
      activeClustersCount: activeClusterIds.size,
      systemicShare,
      highCritical,
      avgDays
    };
  }, [filteredDashboardComplaints]);

  const enrichedClusters = useMemo(() => {
    return clusters.map((clu) => {
      const members = complaints.filter((c) => c.clusterId === clu.id);
      const sortedDates = [...members].map((m) => m.date).sort();
      return {
        ...clu,
        complaintCount: members.length,
        members,
        firstReported: sortedDates[0] || '2026-10-25',
        lastReported: sortedDates[sortedDates.length - 1] || '2026-11-30',
        openCount: members.filter((m) => m.status !== 'Resolved').length
      };
    });
  }, [clusters, complaints]);

  const activeCluster = useMemo(
    () => enrichedClusters.find((c) => c.id === selectedClusterId) || enrichedClusters[0],
    [enrichedClusters, selectedClusterId]
  );

  // Filtered & Sorted Complaints for Complaints Table
  const tableComplaints = useMemo(() => {
    let list = complaints.filter((c) => {
      if (deptFilter !== 'All' && c.department !== deptFilter) return false;
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (priorityFilter !== 'All' && c.priority !== priorityFilter) return false;
      if (complaintStatusFilter !== 'All' && c.status !== complaintStatusFilter) return false;
      if (globalSearch.trim()) {
        const q = globalSearch.toLowerCase();
        const hay = `${c.id} ${c.title} ${c.description} ${c.ward} ${c.department} ${c.clusterId || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const prioRank = { Critical: 4, High: 3, Medium: 2, Low: 1 };
    list = [...list].sort((a, b) => {
      if (complaintSort === 'date-desc') return b.date.localeCompare(a.date);
      if (complaintSort === 'date-asc') return a.date.localeCompare(b.date);
      if (complaintSort === 'priority-desc') return (prioRank[b.priority] || 0) - (prioRank[a.priority] || 0);
      return a.id.localeCompare(b.id);
    });

    return list;
  }, [complaints, deptFilter, categoryFilter, priorityFilter, complaintStatusFilter, globalSearch, complaintSort]);

  const selectedComplaint = useMemo(
    () => complaints.find((c) => c.id === selectedComplaintId) || null,
    [complaints, selectedComplaintId]
  );

  // ==========================================================================
  // INTERACTIVE HANDLERS (INTAKE AI, CRUD, CLUSTERING, PREVENTION, EXPORT)
  // ==========================================================================

  const handleRunIntakeAnalysis = async (e) => {
    e.preventDefault();
    if (!intakeForm.title.trim() || !intakeForm.description.trim()) {
      setIntakeError('Please enter both a complaint title and detailed description.');
      return;
    }
    setIntakeError('');
    setIsAnalyzing(true);
    setAnalysisPreview(null);

    const result = await analyzeComplaintEngine({
      title: intakeForm.title,
      description: intakeForm.description,
      ward: intakeForm.ward,
      existingComplaints: complaints,
      clusters: enrichedClusters,
      apiKey
    });

    setAnalysisPreview(result);
    setIsAnalyzing(false);
  };

  const handleConfirmSaveComplaint = () => {
    if (!analysisPreview) return;

    const nextNum = 1001 + complaints.length + Math.floor(Math.random() * 5);
    const newId = `GRV-2026-${nextNum}`;

    const newRecord = {
      id: newId,
      title: intakeForm.title.trim(),
      description: intakeForm.description.trim(),
      category: analysisPreview.category,
      department: analysisPreview.department,
      ward: intakeForm.ward,
      date: '2026-12-01',
      status: analysisPreview.matchedClusterId ? 'Investigating' : 'Open',
      priority: analysisPreview.priority,
      clusterId: analysisPreview.matchedClusterId,
      citizenName: intakeForm.citizenName.trim() || 'Citizen Portal Submission'
    };

    setComplaints((prev) => [newRecord, ...prev]);
    setShowIntakeModal(false);
    setAnalysisPreview(null);
    setIntakeForm({ title: '', description: '', ward: 'Northridge Sector 4 (Zone-B)', citizenName: '' });

    if (newRecord.clusterId) {
      setSelectedClusterId(newRecord.clusterId);
      showToast(`Saved ${newId} & auto-linked to recurring cluster ${newRecord.clusterId}!`);
    } else {
      showToast(`Saved ${newId} as standalone record (insufficient cluster evidence).`);
    }
  };

  const handleUpdateComplaint = (updated) => {
    setComplaints((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    setEditingComplaint(false);
    showToast(`Updated record ${updated.id}.`);
  };

  const handleDeleteComplaint = (id) => {
    setComplaints((prev) => prev.filter((c) => c.id !== id));
    setDeleteConfirmId(null);
    setSelectedComplaintId(null);
    showToast(`Deleted complaint ${id}.`);
  };

  const handleToggleInvestigationStep = (clusterId, stepId) => {
    setClusters((prev) =>
      prev.map((clu) => {
        if (clu.id !== clusterId) return clu;
        return {
          ...clu,
          investigationSteps: clu.investigationSteps.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s))
        };
      })
    );
  };

  const handleUnlinkComplaintFromCluster = (complaintId) => {
    setComplaints((prev) => prev.map((c) => (c.id === complaintId ? { ...c, clusterId: null } : c)));
    showToast(`Unlinked ${complaintId} from cluster.`);
  };

  const handleAdvanceInterventionStatus = (intId, nextStatus) => {
    setInterventions((prev) =>
      prev.map((item) => (item.id === intId ? { ...item, status: nextStatus } : item))
    );
    showToast(`Intervention ${intId} moved to "${nextStatus}".`);
  };

  const handleUpdateOutcomeNotes = (intId, notes) => {
    setInterventions((prev) =>
      prev.map((item) => (item.id === intId ? { ...item, outcomeNotes: notes } : item))
    );
  };

  const handleCreateIntervention = (e) => {
    e.preventDefault();
    const targetCluster = enrichedClusters.find((c) => c.id === newInterventionForm.clusterId) || enrichedClusters[0];
    const newInt = {
      id: `INT-${201 + interventions.length}`,
      clusterId: targetCluster.id,
      title: newInterventionForm.title.trim() || `Systemic Fix: ${targetCluster.title}`,
      problemAddressed: newInterventionForm.problemAddressed.trim() || targetCluster.summary,
      recommendedAction: newInterventionForm.recommendedAction.trim() || targetCluster.recommendedAction,
      expectedImpact: newInterventionForm.expectedImpact.trim() || 'Projected 60% reduction in recurring cluster volume.',
      priority: newInterventionForm.priority,
      department: targetCluster.department,
      status: 'Proposed',
      createdDate: '2026-12-01',
      targetReviewDate: newInterventionForm.targetReviewDate,
      outcomeNotes: 'Newly proposed from Root-Cause Intelligence workspace.',
      impactMetrics: {
        beforeWeeklyAvg: Number((targetCluster.complaintCount / 4).toFixed(1)),
        afterWeeklyAvg: Number(((targetCluster.complaintCount / 4) * 0.35).toFixed(1)),
        percentChange: -65,
        weeklySeries: [
          { week: 'W1 (Pre)', complaints: 3, post: null },
          { week: 'W2 (Pre)', complaints: 4, post: null },
          { week: 'W3 (Pre)', complaints: 3, post: null },
          { week: 'W4 (Target)', complaints: null, post: 1 },
          { week: 'W5 (Target)', complaints: null, post: 1 }
        ]
      }
    };

    setInterventions((prev) => [newInt, ...prev]);
    setSelectedInterventionId(newInt.id);
    setShowNewInterventionModal(false);
    setActiveTab('prevention');
    showToast(`Created preventive intervention ${newInt.id} linked to ${targetCluster.id}.`);
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Title', 'Category', 'Department', 'Ward', 'Date', 'Status', 'Priority', 'ClusterID', 'Citizen'];
    const escapeCSV = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = complaints.map((c) =>
      [c.id, c.title, c.category, c.department, c.ward, c.date, c.status, c.priority, c.clusterId || 'Unclustered', c.citizenName]
        .map(escapeCSV)
        .join(',')
    );
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GrievanceLens_Export_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${complaints.length} records to CSV.`);
  };

  // Guided Walkthrough Step Navigation
  const WALKTHROUGH_STEPS = [
    {
      step: 1,
      title: 'Step 1 of 5: Executive Systemic Detection',
      body: 'Notice how 32 of 36 complaints are automatically grouped into 5 underlying systemic clusters rather than treated as isolated tickets.',
      actionLabel: 'Inspect Top Water Cluster →',
      onAction: () => {
        setActiveTab('intelligence');
        setSelectedClusterId('CLU-01');
        setWalkthroughStep(2);
      }
    },
    {
      step: 2,
      title: 'Step 2 of 5: Explainable Evidence vs. Hypothesis',
      body: 'In Root-Cause Intelligence, GrievanceLens separates observed spatial-temporal evidence from AI root-cause hypotheses—and avoids false keyword merges.',
      actionLabel: 'Explore Causal Flow Diagram →',
      onAction: () => {
        setSelectedCausalNode('hypothesis');
        setWalkthroughStep(3);
      }
    },
    {
      step: 3,
      title: 'Step 3 of 5: From Diagnosis to Prevention',
      body: 'Every root-cause cluster connects directly to an accountable preventive intervention with before-and-after impact tracking.',
      actionLabel: 'Open Prevention Center →',
      onAction: () => {
        setActiveTab('prevention');
        setSelectedInterventionId('INT-202');
        setWalkthroughStep(4);
      }
    },
    {
      step: 4,
      title: 'Step 4 of 5: Measure Intervention Impact',
      body: 'Track descriptive before/after complaint trends and approve or advance preventive interventions across municipal departments.',
      actionLabel: 'Test Live AI Intake →',
      onAction: () => {
        setActiveTab('complaints');
        setIntakeForm({
          title: PRESET_TEST_COMPLAINTS[0].title,
          description: PRESET_TEST_COMPLAINTS[0].description,
          ward: PRESET_TEST_COMPLAINTS[0].ward,
          citizenName: PRESET_TEST_COMPLAINTS[0].citizenName
        });
        setShowIntakeModal(true);
        setWalkthroughStep(5);
      }
    },
    {
      step: 5,
      title: 'Step 5 of 5: Real-Time Intake Clustering',
      body: 'Click "Run AI Root-Cause Analysis" in the modal to watch the engine match this newly phrased complaint to Cluster CLU-01 in real time!',
      actionLabel: 'Finish Walkthrough ✓',
      onAction: () => setWalkthroughStep(0)
    }
  ];

  const startWalkthrough = () => {
    setActiveTab('overview');
    setWalkthroughStep(1);
  };

  // ==========================================================================
  // RENDER SECTIONS
  // ==========================================================================

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard, badge: null },
    { id: 'complaints', label: 'Complaints', icon: FileText, badge: complaints.length },
    { id: 'intelligence', label: 'Root Cause Intelligence', icon: Network, badge: enrichedClusters.length },
    { id: 'prevention', label: 'Prevention Center', icon: ShieldCheck, badge: interventions.length },
    { id: 'reports', label: 'Reports', icon: BarChart3, badge: null }
  ];

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 flex font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Print Stylesheet */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body, .print-surface { background: #ffffff !important; color: #0f172a !important; }
          .print-card { border: 1px solid #cbd5e1 !important; background: #f8fafc !important; color: #0f172a !important; break-inside: avoid; }
        }
      `}</style>

      {/* ==================================================================== */}
      {/* PERSISTENT SIDEBAR                                                   */}
      {/* ==================================================================== */}
      <aside
        className={`no-print shrink-0 bg-[#0B111E] border-r border-slate-800/90 flex flex-col justify-between transition-all duration-300 ${
          sidebarCollapsed ? 'w-20' : 'w-68'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="h-16 px-4 border-b border-slate-800/90 flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500 via-emerald-500 to-violet-600 p-[1px] shrink-0 shadow-lg shadow-cyan-500/10">
                <div className="w-full h-full bg-[#090D16] rounded-[7px] flex items-center justify-center">
                  <Network className="w-5 h-5 text-cyan-400" />
                </div>
              </div>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold tracking-tight text-white text-sm">GRIEVANCELENS</span>
                    <span className="text-[10px] font-mono font-semibold px-1.5 py-0.2 bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 rounded">
                      AI
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">Systemic Root-Cause Engine</p>
                </div>
              )}
            </div>
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
            >
              {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* Primary Navigation */}
          <nav className="p-3 space-y-1.5">
            {!sidebarCollapsed && (
              <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-slate-500">
                Intelligence Workspace
              </div>
            )}
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500/15 via-violet-500/10 to-transparent text-white border border-cyan-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                  </div>
                  {!sidebarCollapsed && item.badge !== null && (
                    <span
                      className={`text-xs font-mono px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Quick Intake CTA in Sidebar */}
          <div className="px-3 mt-4">
            <button
              onClick={() => {
                setAnalysisPreview(null);
                setShowIntakeModal(true);
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-400 hover:to-cyan-500 text-slate-950 font-semibold text-sm shadow-lg shadow-emerald-500/15 transition-all"
            >
              <Plus className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span>Log & Analyze Complaint</span>}
            </button>
          </div>
        </div>

        {/* Bottom Demo Mode & Walkthrough Card */}
        <div className="p-3 border-t border-slate-800/90 space-y-2">
          {!sidebarCollapsed ? (
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-mono font-semibold text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  {apiKey ? 'LIVE GEMINI API' : 'DEMO MODE ACTIVE'}
                </span>
                <button
                  onClick={() => setShowEngineModal(true)}
                  className="text-[11px] text-cyan-400 hover:underline"
                >
                  Configure
                </button>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed mb-2.5">
                {apiKey
                  ? 'Connected to Gemini 3 Flash for structured root-cause reasoning.'
                  : 'Running transparent local semantic + spatial-temporal clustering engine.'}
              </p>
              <button
                onClick={startWalkthrough}
                className="w-full py-1.5 px-2.5 rounded-lg bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/30 text-violet-200 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
              >
                <Play className="w-3.5 h-3.5 text-violet-400" />
                Guided Demo Tour
              </button>
            </div>
          ) : (
            <button
              onClick={startWalkthrough}
              title="Launch Guided Demo Tour"
              className="w-full p-2.5 rounded-lg bg-violet-500/15 border border-violet-500/30 text-violet-300 flex justify-center"
            >
              <Play className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>

      {/* ==================================================================== */}
      {/* MAIN CONTENT SHELL                                                   */}
      {/* ==================================================================== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP HEADER BAR */}
        <header className="no-print h-16 bg-[#0B111E]/90 backdrop-blur-md border-b border-slate-800/90 px-4 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          {/* Global Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search complaints, wards, IDs (e.g., Northridge, GRV-2026-1001)..."
              className="w-full bg-slate-900/90 border border-slate-800 focus:border-cyan-500/50 rounded-lg pl-9 pr-8 py-1.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-colors"
            />
            {globalSearch && (
              <button
                onClick={() => setGlobalSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-2.5">
            {/* Engine Status Pill */}
            <button
              onClick={() => setShowEngineModal(true)}
              className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-700/80 hover:border-cyan-500/40 text-xs font-mono transition-colors"
            >
              <Cpu className={`w-3.5 h-3.5 ${apiKey ? 'text-emerald-400' : 'text-amber-400'}`} />
              <span className="text-slate-300">
                {apiKey ? 'Gemini 3 Flash Connected' : 'DEMO MODE • Simulated Engine'}
              </span>
            </button>

            {/* Notifications Popover */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 transition-colors"
                title="Systemic Alerts"
              >
                <Bell className="w-4 h-4" />
                <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-1.5 right-1.5" />
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-[#0F172A] border border-slate-700 rounded-xl shadow-2xl p-3 z-50">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
                    <span className="text-xs font-semibold text-white">Systemic Pattern Alerts</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300">3 Active</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <button
                      onClick={() => {
                        setActiveTab('intelligence');
                        setSelectedClusterId('CLU-01');
                        setShowNotifications(false);
                      }}
                      className="w-full text-left p-2 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-800 transition-colors"
                    >
                      <div className="font-semibold text-rose-300">Spike Detected: CLU-01 (+42%)</div>
                      <p className="text-slate-400 mt-0.5">8 morning pressure complaints in Northridge Sector 4.</p>
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab('intelligence');
                        setSelectedClusterId('CLU-04');
                        setShowNotifications(false);
                      }}
                      className="w-full text-left p-2 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-800 transition-colors"
                    >
                      <div className="font-semibold text-amber-300">Repeat Failure: Central Ave Potholes</div>
                      <p className="text-slate-400 mt-0.5">Cold-mix patch failed within 14 days (3rd recurrence).</p>
                    </button>
                    <button
                      onClick={() => {
                        setActiveTab('prevention');
                        setShowNotifications(false);
                      }}
                      className="w-full text-left p-2 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-800 transition-colors"
                    >
                      <div className="font-semibold text-emerald-300">Impact Milestone: Oakwood Sanitation</div>
                      <p className="text-slate-400 mt-0.5">Overflow complaints down 74% post-hopper deployment.</p>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Admin Profile Menu */}
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs transition-colors"
              >
                <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-cyan-500 to-violet-500 flex items-center justify-center font-bold text-slate-950">
                  MA
                </div>
                <span className="hidden sm:inline text-slate-200 font-medium">Municipal Ops</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-60 bg-[#0F172A] border border-slate-700 rounded-xl shadow-2xl p-2 z-50 text-xs">
                  <div className="px-2.5 py-2 border-b border-slate-800 mb-1">
                    <div className="font-semibold text-white">City Operations Directorate</div>
                    <div className="text-slate-400">Civic Intelligence Admin</div>
                  </div>
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      setShowEngineModal(true);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-800 text-slate-200 flex items-center gap-2"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-cyan-400" />
                    AI Engine & API Settings
                  </button>
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      startWalkthrough();
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-800 text-slate-200 flex items-center gap-2"
                  >
                    <Play className="w-3.5 h-3.5 text-violet-400" />
                    Launch Guided Demo
                  </button>
                  <button
                    onClick={handleResetDemoData}
                    className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-rose-500/15 text-rose-300 flex items-center gap-2 mt-1 border-t border-slate-800 pt-2"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Demo Dataset
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* GUIDED WALKTHROUGH BANNER (WHEN ACTIVE) */}
        {walkthroughStep > 0 && (
          <div className="no-print bg-gradient-to-r from-violet-950/90 via-slate-900 to-cyan-950/90 border-b border-violet-500/40 px-4 lg:px-8 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="px-2 py-0.5 rounded bg-violet-500/25 border border-violet-400/40 text-violet-200 font-mono text-xs font-bold shrink-0 mt-0.5">
                TOUR {walkthroughStep}/5
              </span>
              <div>
                <div className="text-sm font-semibold text-white">{WALKTHROUGH_STEPS[walkthroughStep - 1].title}</div>
                <p className="text-xs text-slate-300 mt-0.5">{WALKTHROUGH_STEPS[walkthroughStep - 1].body}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setWalkthroughStep(0)}
                className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white border border-slate-700"
              >
                Exit Tour
              </button>
              <button
                onClick={WALKTHROUGH_STEPS[walkthroughStep - 1].onAction}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors"
              >
                {WALKTHROUGH_STEPS[walkthroughStep - 1].actionLabel}
              </button>
            </div>
          </div>
        )}

        {/* TOAST FEEDBACK */}
        {toastMessage && (
          <div className="no-print fixed bottom-5 right-5 z-50 bg-slate-900 border border-emerald-500/40 text-emerald-200 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 text-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* ================================================================== */}
        {/* ACTIVE PAGE WORKSPACE                                              */}
        {/* ================================================================== */}
        <main className="flex-1 p-4 lg:p-8 max-w-[1600px] w-full mx-auto space-y-6">
          {/* ================================================================ */}
          {/* VIEW 1: EXECUTIVE INTELLIGENCE DASHBOARD (OVERVIEW)              */}
          {/* ================================================================ */}
          {activeTab === 'overview' && (
            <>
              {/* Header & Global Filter Bar */}
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-bold tracking-tight text-white">Executive Intelligence Overview</h1>
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                      From Repeated Complaints to Systemic Solutions
                    </span>
                  </div>
                  <p className="text-sm text-slate-400 mt-1">
                    Real-time systemic pattern detection, root-cause clustering, and preventive intervention telemetry.
                  </p>
                </div>

                {/* Filter Controls */}
                <div className="flex flex-wrap items-center gap-2 bg-[#0F172A] p-2 rounded-xl border border-slate-800">
                  <div className="flex items-center gap-1.5 px-2 text-xs text-slate-400">
                    <Filter className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Filters:</span>
                  </div>
                  <select
                    value={dateRangeFilter}
                    onChange={(e) => setDateRangeFilter(e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="all">All Time (60 Days)</option>
                    <option value="30d">Last 30 Days</option>
                    <option value="7d">Last 7 Days</option>
                  </select>
                  <select
                    value={deptFilter}
                    onChange={(e) => setDeptFilter(e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="All">All Departments</option>
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="All">All Categories</option>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                  >
                    <option value="All">All Priorities</option>
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  {(dateRangeFilter !== 'all' || deptFilter !== 'All' || categoryFilter !== 'All' || priorityFilter !== 'All') && (
                    <button
                      onClick={() => {
                        setDateRangeFilter('all');
                        setDeptFilter('All');
                        setCategoryFilter('All');
                        setPriorityFilter('All');
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 text-xs font-medium"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>

              {/* 5 KPI CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition-colors">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Total Complaints</span>
                    <FileText className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div className="text-2xl font-bold text-white font-mono mt-2">{dashboardKPIs.total}</div>
                  <div className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
                    <span className="text-cyan-400 font-mono">{dashboardKPIs.systemicShare}%</span> linked to systemic clusters
                  </div>
                </div>

                <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition-colors">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Resolved Complaints</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-2xl font-bold text-white font-mono mt-2">{dashboardKPIs.resolved}</div>
                  <div className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
                    <span className="text-emerald-400 font-mono">{dashboardKPIs.resolutionRate}%</span> closure rate across filtered view
                  </div>
                </div>

                <div className="bg-[#0F172A] border border-violet-500/30 rounded-xl p-4 bg-gradient-to-br from-violet-950/20 to-[#0F172A]">
                  <div className="flex items-center justify-between text-xs text-violet-300">
                    <span>Recurring Clusters</span>
                    <Network className="w-4 h-4 text-violet-400" />
                  </div>
                  <div className="text-2xl font-bold text-white font-mono mt-2">{dashboardKPIs.activeClustersCount}</div>
                  <div className="text-xs text-slate-400 mt-1.5">
                    Consolidating <span className="text-violet-300 font-mono">{complaints.filter((c) => c.clusterId).length}</span> repeat reports
                  </div>
                </div>

                <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition-colors">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Open High / Critical</span>
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                  </div>
                  <div className="text-2xl font-bold text-white font-mono mt-2">{dashboardKPIs.highCritical}</div>
                  <div className="text-xs text-slate-400 mt-1.5">
                    Requiring prioritized field engineering
                  </div>
                </div>

                <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition-colors">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Avg. Resolution Time</span>
                    <Clock className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-2xl font-bold text-white font-mono mt-2">{dashboardKPIs.avgDays}d</div>
                  <div className="text-xs text-emerald-400 mt-1.5 flex items-center gap-1">
                    <TrendingDown className="w-3.5 h-3.5" /> -18% faster via cluster batching
                  </div>
                </div>
              </div>

              {/* CHARTS ROW 1: VOLUME TREND + CATEGORY DONUT */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-[#0F172A] border border-slate-800 rounded-xl p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-base font-semibold text-white">Complaint Volume & Systemic Trend</h2>
                      <p className="text-xs text-slate-400">Weekly total grievances vs. recurring cluster-linked reports</p>
                    </div>
                  </div>
                  <VolumeTrendChart complaints={filteredDashboardComplaints} />
                </div>

                <div className="lg:col-span-5 bg-[#0F172A] border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
                  <div className="mb-4">
                    <h2 className="text-base font-semibold text-white">Distribution by Service Category</h2>
                    <p className="text-xs text-slate-400">Proportional share across municipal service domains</p>
                  </div>
                  <CategoryDonutChart complaints={filteredDashboardComplaints} />
                </div>
              </div>

              {/* CHARTS ROW 2: DEPARTMENT DISTRIBUTION + PRIORITY MATRIX */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-[#0F172A] border border-slate-800 rounded-xl p-5">
                  <h2 className="text-base font-semibold text-white">Department Workload & Resolution Breakdown</h2>
                  <p className="text-xs text-slate-400 mb-4">Active open vs. resolved grievances per municipal department</p>
                  <div className="space-y-3">
                    {DEPARTMENTS.map((dept) => {
                      const deptItems = filteredDashboardComplaints.filter((c) => c.department === dept);
                      const resolvedCount = deptItems.filter((c) => c.status === 'Resolved').length;
                      const openCount = deptItems.length - resolvedCount;
                      const maxDept = Math.max(
                        1,
                        ...DEPARTMENTS.map((d) => filteredDashboardComplaints.filter((c) => c.department === d).length)
                      );
                      const totalPct = (deptItems.length / maxDept) * 100;
                      const resPct = deptItems.length > 0 ? (resolvedCount / deptItems.length) * 100 : 0;

                      return (
                        <div key={dept} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-200 font-medium">{dept}</span>
                            <span className="font-mono text-slate-400">
                              <span className="text-emerald-400">{resolvedCount} resolved</span> ·{' '}
                              <span className="text-cyan-400">{openCount} active</span> ({deptItems.length})
                            </span>
                          </div>
                          <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800/80">
                            <div
                              className="h-full flex transition-all duration-500"
                              style={{ width: `${totalPct}%` }}
                            >
                              <div className="bg-emerald-500 h-full" style={{ width: `${resPct}%` }} />
                              <div className="bg-cyan-500 h-full flex-1" />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-5 bg-[#0F172A] border border-slate-800 rounded-xl p-5">
                  <h2 className="text-base font-semibold text-white">Priority & Systemic Exposure</h2>
                  <p className="text-xs text-slate-400 mb-4">Severity breakdown highlighting cluster-linked vs. isolated tickets</p>
                  <div className="space-y-3.5">
                    {PRIORITIES.map((prio) => {
                      const items = filteredDashboardComplaints.filter((c) => c.priority === prio);
                      const clustered = items.filter((c) => Boolean(c.clusterId)).length;
                      const isolated = items.length - clustered;
                      const barColors = {
                        Critical: 'bg-rose-500',
                        High: 'bg-amber-500',
                        Medium: 'bg-cyan-500',
                        Low: 'bg-slate-500'
                      };
                      const pct =
                        filteredDashboardComplaints.length > 0
                          ? Math.round((items.length / filteredDashboardComplaints.length) * 100)
                          : 0;

                      return (
                        <div key={prio} className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
                          <div className="flex items-center justify-between text-xs mb-1.5">
                            <SeverityBadge level={prio} />
                            <span className="font-mono text-slate-300">
                              {items.length} records ({pct}%)
                            </span>
                          </div>
                          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden mb-1.5">
                            <div className={`h-full ${barColors[prio]} transition-all duration-500`} style={{ width: `${pct}%` }} />
                          </div>
                          <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                            <span>Systemic Cluster: {clustered}</span>
                            <span>Isolated: {isolated}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* CRITICAL SYSTEMIC ISSUES & RECOMMENDED INTERVENTIONS */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* Critical Systemic Clusters */}
                <div className="xl:col-span-8 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-semibold text-white">Critical Systemic Issues</h2>
                      <p className="text-xs text-slate-400">
                        Top recurring grievance clusters grouped by underlying failure mechanism
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab('intelligence')}
                      className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1"
                    >
                      Open Root-Cause Workspace <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {enrichedClusters.slice(0, 4).map((clu) => (
                      <div
                        key={clu.id}
                        className="bg-[#0F172A] border border-slate-800 hover:border-cyan-500/40 rounded-xl p-4 flex flex-col justify-between transition-all"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-xs font-mono text-cyan-400">{clu.id}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono text-rose-300 flex items-center gap-0.5">
                                <TrendingUp className="w-3 h-3" /> {clu.trend}
                              </span>
                              <SeverityBadge level={clu.severity} />
                            </div>
                          </div>

                          <h3 className="text-sm font-semibold text-white leading-snug mb-1.5">{clu.title}</h3>
                          <div className="flex items-center gap-3 text-xs text-slate-400 mb-3">
                            <span className="flex items-center gap-1">
                              <Building2 className="w-3.5 h-3.5 text-slate-500" />
                              {clu.department}
                            </span>
                            <span className="font-mono text-violet-300">{clu.complaintCount} complaints</span>
                          </div>

                          <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800/90 text-xs text-slate-300 mb-3">
                            <span className="text-[10px] font-mono uppercase tracking-wider text-amber-300 block mb-0.5">
                              Likely Root Cause ({clu.confidence}% conf.)
                            </span>
                            <p className="line-clamp-2 text-slate-300">{clu.hypothesis}</p>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedClusterId(clu.id);
                            setActiveTab('intelligence');
                          }}
                          className="w-full py-2 px-3 rounded-lg bg-slate-800/90 hover:bg-cyan-500/15 hover:text-cyan-300 border border-slate-700 hover:border-cyan-500/40 text-xs font-medium text-slate-200 flex items-center justify-center gap-1.5 transition-colors"
                        >
                          Investigate Cluster <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommended Preventive Interventions */}
                <div className="xl:col-span-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-semibold text-white">Recommended Interventions</h2>
                      <p className="text-xs text-slate-400">High-leverage systemic fixes</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('prevention')}
                      className="text-xs text-emerald-400 hover:text-emerald-300 font-medium"
                    >
                      Prevention Center →
                    </button>
                  </div>

                  <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-4 space-y-3">
                    {interventions.map((intv) => (
                      <div
                        key={intv.id}
                        onClick={() => {
                          setSelectedInterventionId(intv.id);
                          setActiveTab('prevention');
                        }}
                        className="p-3 rounded-lg bg-slate-900/90 hover:bg-slate-800/90 border border-slate-800 hover:border-emerald-500/30 cursor-pointer transition-all"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[11px] font-mono text-emerald-400">{intv.id} · {intv.clusterId}</span>
                          <StatusBadge status={intv.status} />
                        </div>
                        <div className="text-xs font-semibold text-white mb-1">{intv.title}</div>
                        <p className="text-[11px] text-slate-400 line-clamp-2">{intv.expectedImpact}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ================================================================ */}
          {/* VIEW 2: COMPLAINT MANAGEMENT & INTAKE AI ANALYZER                */}
          {/* ================================================================ */}
          {activeTab === 'complaints' && (
            <>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-white">Complaint Management & AI Intake</h1>
                  <p className="text-sm text-slate-400 mt-1">
                    Search, filter, inspect, and analyze citizen grievances with automated cluster similarity matching.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setAnalysisPreview(null);
                    setShowIntakeModal(true);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-semibold text-sm shadow-lg shadow-emerald-500/20"
                >
                  <Sparkles className="w-4 h-4" />
                  Log & Analyze New Complaint
                </button>
              </div>

              {/* Filter & Sort Toolbar */}
              <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={deptFilter}
                    onChange={(e) => setDeptFilter(e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
                  >
                    <option value="All">All Departments</option>
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>

                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
                  >
                    <option value="All">All Categories</option>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>

                  <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
                  >
                    <option value="All">All Priorities</option>
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>

                  <select
                    value={complaintStatusFilter}
                    onChange={(e) => setComplaintStatusFilter(e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
                  >
                    <option value="All">All Statuses</option>
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400">Sort by:</span>
                  <select
                    value={complaintSort}
                    onChange={(e) => setComplaintSort(e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
                  >
                    <option value="date-desc">Newest First</option>
                    <option value="date-asc">Oldest First</option>
                    <option value="priority-desc">Highest Priority</option>
                    <option value="id-asc">Complaint ID</option>
                  </select>
                </div>
              </div>

              {/* Complaints Table */}
              <div className="bg-[#0F172A] border border-slate-800 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-900/70 text-[11px] font-mono uppercase tracking-wider text-slate-400">
                        <th className="py-3 px-4">ID</th>
                        <th className="py-3 px-4">Grievance Summary</th>
                        <th className="py-3 px-4">Department & Zone</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Priority</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Linked Cluster</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80 text-xs">
                      {tableComplaints.map((item) => (
                        <tr
                          key={item.id}
                          onClick={() => {
                            setSelectedComplaintId(item.id);
                            setEditingComplaint(false);
                          }}
                          className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                        >
                          <td className="py-3.5 px-4 font-mono text-cyan-400 font-medium whitespace-nowrap">{item.id}</td>
                          <td className="py-3.5 px-4 max-w-xs">
                            <div className="font-semibold text-white truncate">{item.title}</div>
                            <div className="text-slate-400 truncate mt-0.5">{item.description}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="text-slate-200">{item.department}</div>
                            <div className="text-slate-500 text-[11px] flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3 h-3" /> {item.ward}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-slate-400 whitespace-nowrap">{item.date}</td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <SeverityBadge level={item.priority} />
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <StatusBadge status={item.status} />
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            {item.clusterId ? (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedClusterId(item.clusterId);
                                  setActiveTab('intelligence');
                                }}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-violet-500/15 text-violet-300 border border-violet-500/30 font-mono text-[11px] hover:bg-violet-500/25"
                              >
                                <Network className="w-3 h-3" /> {item.clusterId}
                              </button>
                            ) : (
                              <span className="text-slate-500 font-mono text-[11px]">Isolated</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={() => {
                                setSelectedComplaintId(item.id);
                                setEditingComplaint(false);
                              }}
                              className="p-1.5 rounded hover:bg-slate-700 text-slate-300"
                              title="Inspect Details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {tableComplaints.length === 0 && (
                        <tr>
                          <td colSpan={8} className="py-10 text-center text-slate-400">
                            No complaints match your current filter criteria.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* ================================================================ */}
          {/* VIEW 3: ROOT-CAUSE INTELLIGENCE (CORE INNOVATION WORKSPACE)      */}
          {/* ================================================================ */}
          {activeTab === 'intelligence' && activeCluster && (
            <>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-bold tracking-tight text-white">Root-Cause Intelligence Engine</h1>
                    <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30">
                      Explainable Systemic Clustering
                    </span>
                  </div>
                  <p className="text-sm text-slate-400 mt-1">
                    Separates observed complaint evidence from AI hypotheses, preventing false keyword merges.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setNewInterventionForm({
                      clusterId: activeCluster.id,
                      title: `Preventive Fix: ${activeCluster.title}`,
                      problemAddressed: activeCluster.summary,
                      recommendedAction: activeCluster.recommendedAction,
                      expectedImpact: 'Projected 65% reduction in recurring cluster complaints within 30 days.',
                      priority: activeCluster.severity === 'Critical' ? 'Critical' : 'High',
                      targetReviewDate: '2026-12-22'
                    });
                    setShowNewInterventionModal(true);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs shadow-lg shadow-emerald-500/15"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Create Preventive Intervention for {activeCluster.id}
                </button>
              </div>

              {/* Cluster Selector Strip */}
              <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-3">
                {enrichedClusters.map((clu) => {
                  const isSel = clu.id === activeCluster.id;
                  return (
                    <button
                      key={clu.id}
                      onClick={() => setSelectedClusterId(clu.id)}
                      className={`text-left p-3.5 rounded-xl border transition-all ${
                        isSel
                          ? 'bg-gradient-to-br from-violet-950/50 via-[#0F172A] to-cyan-950/30 border-cyan-400/60 shadow-lg shadow-cyan-500/10'
                          : 'bg-[#0F172A] border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-mono font-bold text-cyan-400">{clu.id}</span>
                        <SeverityBadge level={clu.severity} />
                      </div>
                      <div className="text-xs font-semibold text-white line-clamp-2 mb-2">{clu.title}</div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                        <span>{clu.complaintCount} records</span>
                        <span className="text-emerald-400">{clu.confidence}% conf</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Deep Cluster Investigation Workspace */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* Left 8 Cols: Causal Pipeline + Evidence vs Hypothesis + Explainability */}
                <div className="xl:col-span-8 space-y-6">
                  {/* Cluster Header Card */}
                  <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="px-2.5 py-1 rounded-md bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-mono text-xs font-bold">
                          {activeCluster.id}
                        </span>
                        <SeverityBadge level={activeCluster.severity} />
                        <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-slate-800 text-slate-300">
                          Impact Score: {activeCluster.impactScore}/100
                        </span>
                      </div>
                      <div className="text-xs font-mono text-slate-400">
                        Span: {activeCluster.firstReported} → {activeCluster.lastReported}
                      </div>
                    </div>

                    <h2 className="text-xl font-bold text-white mb-2">{activeCluster.title}</h2>
                    <p className="text-sm text-slate-300 leading-relaxed mb-4">{activeCluster.summary}</p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-800/90 text-xs">
                      <div>
                        <span className="text-slate-500 block">Affected Department</span>
                        <span className="text-slate-200 font-medium">{activeCluster.department}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Primary Service Zone</span>
                        <span className="text-slate-200 font-medium">{activeCluster.ward}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Cluster Volume</span>
                        <span className="text-cyan-400 font-mono font-semibold">
                          {activeCluster.complaintCount} complaints ({activeCluster.openCount} active)
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Hypothesis Confidence</span>
                        <span className="text-emerald-400 font-mono font-semibold">{activeCluster.confidence}% (Model-Assisted)</span>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Causal Relationship Flow Diagram */}
                  <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                          <GitBranch className="w-4 h-4 text-cyan-400" />
                          Interactive Causal Chain (Click any stage to inspect)
                        </h3>
                      </div>
                      <span className="text-[11px] font-mono text-slate-400">Evidence → Pattern → Hypothesis → Prevention</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      {[
                        {
                          key: 'records',
                          step: '1. Observed Records',
                          metric: `${activeCluster.complaintCount} Citizen Reports`,
                          accent: 'border-cyan-500/50 bg-cyan-950/20 text-cyan-300'
                        },
                        {
                          key: 'pattern',
                          step: '2. Recurring Signal',
                          metric: `${activeCluster.ward}`,
                          accent: 'border-violet-500/50 bg-violet-950/20 text-violet-300'
                        },
                        {
                          key: 'hypothesis',
                          step: '3. Likely Root Cause',
                          metric: `${activeCluster.confidence}% Confidence`,
                          accent: 'border-amber-500/50 bg-amber-950/20 text-amber-300'
                        },
                        {
                          key: 'action',
                          step: '4. Preventive Fix',
                          metric: 'Systemic Intervention',
                          accent: 'border-emerald-500/50 bg-emerald-950/20 text-emerald-300'
                        }
                      ].map((node) => (
                        <button
                          key={node.key}
                          onClick={() => setSelectedCausalNode(node.key)}
                          className={`p-3 rounded-xl border text-left transition-all ${
                            selectedCausalNode === node.key
                              ? `${node.accent} ring-1 ring-white/20`
                              : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <div className="text-[11px] font-mono uppercase opacity-80">{node.step}</div>
                          <div className="text-xs font-semibold text-white mt-1 truncate">{node.metric}</div>
                        </button>
                      ))}
                    </div>

                    <div className="mt-3 p-3.5 rounded-lg bg-slate-900/90 border border-slate-800 text-xs text-slate-300">
                      {selectedCausalNode === 'records' && (
                        <div>
                          <strong className="text-cyan-300">Stage 1 — Observed Citizen Records:</strong>{' '}
                          {activeCluster.complaintCount} separate complaints logged between {activeCluster.firstReported} and{' '}
                          {activeCluster.lastReported} describing matching physical failure symptoms in {activeCluster.ward}.
                        </div>
                      )}
                      {selectedCausalNode === 'pattern' && (
                        <div>
                          <strong className="text-violet-300">Stage 2 — Spatial-Temporal Pattern:</strong>{' '}
                          {activeCluster.groupingExplanation.spatialSignal}. {activeCluster.groupingExplanation.temporalSignal}.
                        </div>
                      )}
                      {selectedCausalNode === 'hypothesis' && (
                        <div>
                          <strong className="text-amber-300">Stage 3 — Unverified AI Root-Cause Hypothesis:</strong>{' '}
                          {activeCluster.hypothesis}
                        </div>
                      )}
                      {selectedCausalNode === 'action' && (
                        <div>
                          <strong className="text-emerald-300">Stage 4 — Recommended Systemic Prevention:</strong>{' '}
                          {activeCluster.recommendedAction}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* OBSERVED EVIDENCE VS. AI HYPOTHESIS (STRICT SEPARATION) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Observed Evidence */}
                    <div className="bg-[#0F172A] border border-cyan-500/30 rounded-xl p-5">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" /> Observed Empirical Evidence
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300">
                          Verified Records
                        </span>
                      </div>
                      <ul className="space-y-2.5 text-xs text-slate-300">
                        {activeCluster.observedEvidence.map((ev, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 shrink-0" />
                            <span>{ev}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* AI-Generated Hypothesis */}
                    <div className="bg-[#0F172A] border border-amber-500/30 rounded-xl p-5">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4" /> AI Root-Cause Hypothesis
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-300">
                          Requires Field Confirmation
                        </span>
                      </div>
                      <p className="text-xs text-slate-200 leading-relaxed mb-3 p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/20">
                        {activeCluster.hypothesis}
                      </p>
                      <div className="text-[11px] font-semibold text-slate-400 mb-1.5">Alternative Hypotheses to Rule Out:</div>
                      <ul className="space-y-1.5 text-xs text-slate-400">
                        {activeCluster.alternativeHypotheses.map((alt, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-amber-400 font-mono">•</span>
                            <span>{alt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* WHY THESE COMPLAINTS WERE GROUPED (EXPLAINABILITY) */}
                  <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-5 space-y-3">
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                      <Cpu className="w-4 h-4 text-violet-400" />
                      Explainability: Why These Complaints Were Grouped Together
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                        <div className="text-slate-400 mb-1">Semantic Symptom Overlap</div>
                        <div className="flex flex-wrap gap-1.5">
                          {activeCluster.groupingExplanation.semanticTokens.map((tok) => (
                            <span key={tok} className="px-2 py-0.5 rounded bg-violet-500/15 text-violet-200 font-mono text-[11px]">
                              "{tok}"
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
                        <div className="text-slate-400">Spatial & Temporal Correlation</div>
                        <p className="text-slate-200">{activeCluster.groupingExplanation.spatialSignal}</p>
                        <p className="text-cyan-300 font-mono text-[11px]">{activeCluster.groupingExplanation.temporalSignal}</p>
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/25 text-xs text-emerald-200 flex items-start gap-2">
                      <ShieldAlert className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <strong>False-Positive Guardrail:</strong> {activeCluster.groupingExplanation.exclusionNote}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right 4 Cols: Field Investigation Checklist + Contributing Complaints */}
                <div className="xl:col-span-4 space-y-6">
                  {/* Interactive Verification Checklist */}
                  <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-5">
                    <h3 className="text-sm font-semibold text-white mb-1 flex items-center gap-2">
                      <ClipboardCheck className="w-4 h-4 text-emerald-400" />
                      Field Verification Checklist
                    </h3>
                    <p className="text-xs text-slate-400 mb-3">
                      Steps required to confirm or refute the AI hypothesis
                    </p>
                    <div className="space-y-2.5">
                      {activeCluster.investigationSteps.map((step) => (
                        <label
                          key={step.id}
                          className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 hover:border-slate-700 cursor-pointer text-xs"
                        >
                          <input
                            type="checkbox"
                            checked={step.done}
                            onChange={() => handleToggleInvestigationStep(activeCluster.id, step.id)}
                            className="mt-0.5 rounded border-slate-600 bg-slate-800 text-emerald-500 focus:ring-0"
                          />
                          <span className={step.done ? 'line-through text-slate-500' : 'text-slate-200'}>{step.text}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Contributing Complaint Records */}
                  <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold text-white">
                        Contributing Records ({activeCluster.members.length})
                      </h3>
                      <span className="text-[11px] font-mono text-slate-400">Live Linked</span>
                    </div>
                    <div className="space-y-2.5 max-h-[440px] overflow-y-auto pr-1">
                      {activeCluster.members.map((m) => (
                        <div key={m.id} className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 text-xs">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-mono text-cyan-400">{m.id}</span>
                            <span className="font-mono text-slate-500">{m.date}</span>
                          </div>
                          <div className="font-semibold text-white mb-1">{m.title}</div>
                          <p className="text-slate-400 line-clamp-2 mb-2">"{m.description}"</p>
                          <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                            <StatusBadge status={m.status} />
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setSelectedComplaintId(m.id);
                                  setEditingComplaint(false);
                                }}
                                className="text-cyan-400 hover:underline"
                              >
                                Inspect
                              </button>
                              <button
                                onClick={() => handleUnlinkComplaintFromCluster(m.id)}
                                className="text-slate-500 hover:text-rose-300"
                              >
                                Unlink
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ================================================================ */}
          {/* VIEW 4: PREVENTION CENTER & IMPACT TRACKER                       */}
          {/* ================================================================ */}
          {activeTab === 'prevention' && (
            <>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-white">Prevention Center & Impact Tracker</h1>
                  <p className="text-sm text-slate-400 mt-1">
                    Manage systemic interventions from proposal to field completion and evaluate post-action complaint reduction.
                  </p>
                </div>
                <button
                  onClick={() => setShowNewInterventionModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm"
                >
                  <Plus className="w-4 h-4" />
                  Propose Preventive Action
                </button>
              </div>

              {/* Workflow Filter Tabs */}
              <div className="flex flex-wrap items-center gap-2">
                {['All', 'Proposed', 'Approved', 'In Progress', 'Completed'].map((st) => {
                  const count = st === 'All' ? interventions.length : interventions.filter((i) => i.status === st).length;
                  return (
                    <button
                      key={st}
                      onClick={() => setPreventionStatusTab(st)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        preventionStatusTab === st
                          ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                          : 'bg-[#0F172A] border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {st} ({count})
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* Intervention Cards List */}
                <div className="xl:col-span-7 space-y-4">
                  {interventions
                    .filter((i) => preventionStatusTab === 'All' || i.status === preventionStatusTab)
                    .map((intv) => {
                      const isSelected = intv.id === selectedInterventionId;
                      const linkedCount = complaints.filter((c) => c.clusterId === intv.clusterId).length;
                      return (
                        <div
                          key={intv.id}
                          onClick={() => setSelectedInterventionId(intv.id)}
                          className={`bg-[#0F172A] border rounded-xl p-5 cursor-pointer transition-all ${
                            isSelected ? 'border-emerald-500/50 shadow-lg shadow-emerald-500/5' : 'border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-emerald-400">{intv.id}</span>
                              <span className="font-mono text-xs px-2 py-0.5 rounded bg-violet-500/15 text-violet-300">
                                Cluster {intv.clusterId} ({linkedCount} complaints)
                              </span>
                              <SeverityBadge level={intv.priority} />
                            </div>
                            <StatusBadge status={intv.status} />
                          </div>

                          <h3 className="text-base font-bold text-white mb-1.5">{intv.title}</h3>
                          <p className="text-xs text-slate-300 mb-3">{intv.recommendedAction}</p>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 text-xs mb-3">
                            <div>
                              <span className="text-slate-500 block text-[11px]">Department</span>
                              <span className="text-slate-200">{intv.department}</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block text-[11px]">Created / Target Review</span>
                              <span className="font-mono text-slate-200">
                                {intv.createdDate} → {intv.targetReviewDate}
                              </span>
                            </div>
                            <div>
                              <span className="text-slate-500 block text-[11px]">Observed / Projected Delta</span>
                              <span className="font-mono text-emerald-400 font-semibold">
                                {intv.impactMetrics.percentChange}% weekly volume
                              </span>
                            </div>
                          </div>

                          {/* Status Workflow Controls */}
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center gap-1.5 text-xs">
                              {intv.status === 'Proposed' && (
                                <button
                                  onClick={() => handleAdvanceInterventionStatus(intv.id, 'Approved')}
                                  className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold"
                                >
                                  Approve Action
                                </button>
                              )}
                              {intv.status === 'Approved' && (
                                <button
                                  onClick={() => handleAdvanceInterventionStatus(intv.id, 'In Progress')}
                                  className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold"
                                >
                                  Start Field Execution
                                </button>
                              )}
                              {intv.status === 'In Progress' && (
                                <button
                                  onClick={() => handleAdvanceInterventionStatus(intv.id, 'Completed')}
                                  className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold"
                                >
                                  Mark Completed
                                </button>
                              )}
                              <button
                                onClick={() => {
                                  setSelectedClusterId(intv.clusterId);
                                  setActiveTab('intelligence');
                                }}
                                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
                              >
                                View Cluster Evidence
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>

                {/* Right 5 Cols: Before vs. After Impact Measurement & Outcome Log */}
                {(() => {
                  const activeIntv = interventions.find((i) => i.id === selectedInterventionId) || interventions[0];
                  if (!activeIntv) return null;
                  const maxSeries = Math.max(6, ...activeIntv.impactMetrics.weeklySeries.map((w) => Math.max(w.complaints || 0, w.post || 0)));

                  return (
                    <div className="xl:col-span-5 space-y-5">
                      <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-5">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-mono text-emerald-400 uppercase tracking-wider">
                            Before vs. After Impact Tracking
                          </span>
                          <span className="text-xs font-mono text-slate-400">{activeIntv.id}</span>
                        </div>
                        <h3 className="text-base font-bold text-white mb-4">{activeIntv.title}</h3>

                        {/* Comparison Metric Boxes */}
                        <div className="grid grid-cols-3 gap-3 mb-5">
                          <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                            <span className="text-[11px] text-slate-400 block">Pre-Action Avg</span>
                            <span className="text-lg font-bold font-mono text-rose-300">
                              {activeIntv.impactMetrics.beforeWeeklyAvg}/wk
                            </span>
                          </div>
                          <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                            <span className="text-[11px] text-slate-400 block">Post-Action Avg</span>
                            <span className="text-lg font-bold font-mono text-emerald-400">
                              {activeIntv.impactMetrics.afterWeeklyAvg}/wk
                            </span>
                          </div>
                          <div className="p-3 rounded-lg bg-emerald-950/30 border border-emerald-500/30">
                            <span className="text-[11px] text-emerald-300 block">Volume Change</span>
                            <span className="text-lg font-bold font-mono text-emerald-400">
                              {activeIntv.impactMetrics.percentChange}%
                            </span>
                          </div>
                        </div>

                        {/* Weekly Bar Comparison */}
                        <div className="space-y-2.5 mb-4">
                          <div className="flex items-center justify-between text-xs text-slate-400">
                            <span>Weekly Complaint Trajectory</span>
                            <div className="flex items-center gap-3">
                              <span className="flex items-center gap-1">
                                <span className="w-2.5 h-2.5 rounded-sm bg-rose-500/80" /> Pre-Intervention
                              </span>
                              <span className="flex items-center gap-1">
                                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400" /> Post-Intervention
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-6 gap-2 items-end h-36 pt-4 px-2 bg-slate-900/80 rounded-lg border border-slate-800">
                            {activeIntv.impactMetrics.weeklySeries.map((wk) => {
                              const val = wk.post !== null ? wk.post : wk.complaints || 0;
                              const isPost = wk.post !== null;
                              const heightPct = Math.max(8, (val / maxSeries) * 100);
                              return (
                                <div key={wk.week} className="flex flex-col items-center gap-1 h-full justify-end pb-2">
                                  <span className="text-[11px] font-mono text-slate-300">{val}</span>
                                  <div
                                    className={`w-full max-w-[28px] rounded-t transition-all duration-500 ${
                                      isPost ? 'bg-emerald-400' : 'bg-rose-500/80'
                                    }`}
                                    style={{ height: `${heightPct}%` }}
                                  />
                                  <span className="text-[10px] font-mono text-slate-500 text-center leading-tight">
                                    {wk.week}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Methodological Causation Disclaimer */}
                        <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-700/80 text-[11px] text-slate-400 flex items-start gap-2 mb-4">
                          <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                          <span>
                            <strong>Methodological Note:</strong> Descriptive before/after complaint comparisons measure observed volume trends following action deployment and do not independently prove sole statistical causation without multi-week control monitoring.
                          </span>
                        </div>

                        {/* Editable Field Outcome Notes */}
                        <div>
                          <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                            Field Implementation & Outcome Notes
                          </label>
                          <textarea
                            rows={3}
                            value={activeIntv.outcomeNotes}
                            onChange={(e) => handleUpdateOutcomeNotes(activeIntv.id, e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500/50"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </>
          )}

          {/* ================================================================ */}
          {/* VIEW 5: REPORTS & EXPORT                                         */}
          {/* ================================================================ */}
          {activeTab === 'reports' && (
            <div className="space-y-6 print-surface">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-white">Executive Governance Report & Export</h1>
                  <p className="text-sm text-slate-400 mt-1">
                    Consolidated municipal grievance audit, systemic root-cause register, and CSV/PDF export tools.
                  </p>
                </div>
                <div className="no-print flex items-center gap-3">
                  <button
                    onClick={handleExportCSV}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-xs font-semibold"
                  >
                    <Download className="w-4 h-4 text-cyan-400" />
                    Export Dataset (CSV)
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold"
                  >
                    <Printer className="w-4 h-4" />
                    Print / Save PDF Report
                  </button>
                </div>
              </div>

              {/* Executive Summary Metrics */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="print-card bg-[#0F172A] border border-slate-800 rounded-xl p-4">
                  <div className="text-xs text-slate-400">Total Audited Complaints</div>
                  <div className="text-2xl font-bold font-mono text-white mt-1">{complaints.length}</div>
                </div>
                <div className="print-card bg-[#0F172A] border border-slate-800 rounded-xl p-4">
                  <div className="text-xs text-slate-400">Systemic Cluster Coverage</div>
                  <div className="text-2xl font-bold font-mono text-cyan-400 mt-1">
                    {Math.round((complaints.filter((c) => c.clusterId).length / Math.max(1, complaints.length)) * 100)}%
                  </div>
                </div>
                <div className="print-card bg-[#0F172A] border border-slate-800 rounded-xl p-4">
                  <div className="text-xs text-slate-400">Active Root-Cause Clusters</div>
                  <div className="text-2xl font-bold font-mono text-violet-400 mt-1">{enrichedClusters.length}</div>
                </div>
                <div className="print-card bg-[#0F172A] border border-slate-800 rounded-xl p-4">
                  <div className="text-xs text-slate-400">Preventive Interventions</div>
                  <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">{interventions.length}</div>
                </div>
              </div>

              {/* Recurring Root-Cause Register Table */}
              <div className="print-card bg-[#0F172A] border border-slate-800 rounded-xl p-5">
                <h2 className="text-base font-semibold text-white mb-3">Systemic Root-Cause Cluster Register</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase">
                        <th className="py-2.5 px-3">Cluster ID</th>
                        <th className="py-2.5 px-3">Systemic Issue</th>
                        <th className="py-2.5 px-3">Department</th>
                        <th className="py-2.5 px-3">Records</th>
                        <th className="py-2.5 px-3">Confidence</th>
                        <th className="py-2.5 px-3">Working Root-Cause Hypothesis</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {enrichedClusters.map((clu) => (
                        <tr key={clu.id}>
                          <td className="py-3 px-3 font-mono text-cyan-400 font-semibold">{clu.id}</td>
                          <td className="py-3 px-3 font-semibold text-white">{clu.title}</td>
                          <td className="py-3 px-3 text-slate-300">{clu.department}</td>
                          <td className="py-3 px-3 font-mono">{clu.complaintCount}</td>
                          <td className="py-3 px-3 font-mono text-emerald-400">{clu.confidence}%</td>
                          <td className="py-3 px-3 text-slate-300 max-w-md">{clu.hypothesis}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Department Performance Scorecard */}
              <div className="print-card bg-[#0F172A] border border-slate-800 rounded-xl p-5">
                <h2 className="text-base font-semibold text-white mb-3">Department Performance & Resolution Scorecard</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase">
                        <th className="py-2.5 px-3">Department</th>
                        <th className="py-2.5 px-3">Total Assigned</th>
                        <th className="py-2.5 px-3">Resolved</th>
                        <th className="py-2.5 px-3">Open / Investigating</th>
                        <th className="py-2.5 px-3">Resolution Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {DEPARTMENTS.map((dept) => {
                        const list = complaints.filter((c) => c.department === dept);
                        const res = list.filter((c) => c.status === 'Resolved').length;
                        const rate = list.length > 0 ? Math.round((res / list.length) * 100) : 0;
                        return (
                          <tr key={dept}>
                            <td className="py-3 px-3 font-medium text-white">{dept}</td>
                            <td className="py-3 px-3 font-mono">{list.length}</td>
                            <td className="py-3 px-3 font-mono text-emerald-400">{res}</td>
                            <td className="py-3 px-3 font-mono text-amber-300">{list.length - res}</td>
                            <td className="py-3 px-3 font-mono">{rate}%</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ==================================================================== */}
      {/* MODAL 1: LOG & ANALYZE NEW COMPLAINT (MODULAR AI INTAKE)             */}
      {/* ==================================================================== */}
      {showIntakeModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0F172A] border border-slate-700 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden my-8">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-cyan-400" />
                <h2 className="text-base font-bold text-white">Intelligent Complaint Intake & Root-Cause Analyzer</h2>
              </div>
              <button onClick={() => setShowIntakeModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* 1-Click Test Presets */}
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block mb-2">
                  Quick Demo Presets (Test Semantic Clustering vs. Isolated Incident):
                </span>
                <div className="flex flex-wrap gap-2">
                  {PRESET_TEST_COMPLAINTS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        setIntakeForm({
                          title: p.title,
                          description: p.description,
                          ward: p.ward,
                          citizenName: p.citizenName
                        });
                        setAnalysisPreview(null);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-cyan-300 transition-colors"
                    >
                      + {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleRunIntakeAnalysis} className="space-y-3.5">
                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1">Complaint Title *</label>
                  <input
                    type="text"
                    value={intakeForm.title}
                    onChange={(e) => setIntakeForm({ ...intakeForm, title: e.target.value })}
                    placeholder="e.g., Tap runs dry every morning before 8 AM"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1">Detailed Description *</label>
                  <textarea
                    rows={3}
                    value={intakeForm.description}
                    onChange={(e) => setIntakeForm({ ...intakeForm, description: e.target.value })}
                    placeholder="Describe symptoms, time of day, duration, and impact..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1">Ward / Service Zone</label>
                    <select
                      value={intakeForm.ward}
                      onChange={(e) => setIntakeForm({ ...intakeForm, ward: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
                    >
                      <option value="Northridge Sector 4 (Zone-B)">Northridge Sector 4 (Zone-B)</option>
                      <option value="Eastside Industrial Corridor">Eastside Industrial Corridor</option>
                      <option value="Oakwood District">Oakwood District</option>
                      <option value="Central Transit Hub">Central Transit Hub</option>
                      <option value="Riverview Ward 7">Riverview Ward 7</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1">Citizen / Reporter Name</label>
                    <input
                      type="text"
                      value={intakeForm.citizenName}
                      onChange={(e) => setIntakeForm({ ...intakeForm, citizenName: e.target.value })}
                      placeholder="Optional"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none"
                    />
                  </div>
                </div>

                {intakeError && <p className="text-xs text-rose-400">{intakeError}</p>}

                <div className="flex items-center justify-between pt-2">
                  <span className="text-[11px] font-mono text-slate-400">
                    Engine: {apiKey ? 'Live Gemini 3 Flash API' : 'Simulated Local Intelligence Engine'}
                  </span>
                  <button
                    type="submit"
                    disabled={isAnalyzing}
                    className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-semibold text-xs flex items-center gap-2"
                  >
                    <Cpu className="w-4 h-4" />
                    {isAnalyzing ? 'Analyzing Patterns...' : 'Run AI Root-Cause Analysis'}
                  </button>
                </div>
              </form>

              {/* Structured AI Analysis Output Card */}
              {analysisPreview && (
                <div className="mt-4 p-4 rounded-xl bg-slate-900/95 border border-cyan-500/40 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono font-bold text-cyan-300 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      {analysisPreview.engineMode === 'LIVE_GEMINI_API'
                        ? 'LIVE GEMINI API STRUCTURED OUTPUT'
                        : 'SIMULATED ENGINE ANALYSIS OUTPUT'}
                    </span>
                    <div className="flex items-center gap-2">
                      <SeverityBadge level={analysisPreview.priority} />
                      <span className="text-xs font-mono text-emerald-400">
                        {analysisPreview.confidence}% confidence
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2 rounded bg-slate-950 border border-slate-800">
                      <span className="text-slate-500 block text-[10px]">Assigned Department</span>
                      <span className="text-white font-medium">{analysisPreview.department}</span>
                    </div>
                    <div className="p-2 rounded bg-slate-950 border border-slate-800">
                      <span className="text-slate-500 block text-[10px]">Systemic Cluster Match</span>
                      {analysisPreview.matchedClusterId ? (
                        <span className="text-violet-300 font-mono font-semibold">
                          Linked to {analysisPreview.matchedClusterId}
                        </span>
                      ) : (
                        <span className="text-amber-300 font-mono">Isolated / Insufficient Evidence</span>
                      )}
                    </div>
                  </div>

                  <div className="text-xs text-slate-200 bg-slate-950 p-2.5 rounded border border-slate-800">
                    <strong className="text-amber-300 block mb-0.5">Root-Cause Assessment:</strong>
                    {analysisPreview.likelyRootCause}
                  </div>

                  <div className="text-xs text-slate-300">
                    <span className="text-slate-400 font-medium">Evidence Signals:</span>
                    <ul className="mt-1 space-y-1 text-[11px] text-slate-300">
                      {analysisPreview.evidenceSignals.map((sig, i) => (
                        <li key={i}>• {sig}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => setShowIntakeModal(false)}
                      className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmSaveComplaint}
                      className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5"
                    >
                      <Check className="w-4 h-4" />
                      Save Record & Update Live Analytics
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 2: COMPLAINT DETAIL, EDIT & RELATED RECORDS DRAWER             */}
      {/* ==================================================================== */}
      {selectedComplaint && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border border-slate-700 rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-sm font-bold text-cyan-400">{selectedComplaint.id}</span>
                <SeverityBadge level={selectedComplaint.priority} />
              </div>
              <button onClick={() => setSelectedComplaintId(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              {!editingComplaint ? (
                <>
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1">{selectedComplaint.title}</h3>
                    <p className="text-sm text-slate-300 leading-relaxed">{selectedComplaint.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800">
                    <div>
                      <span className="text-slate-500 block">Department</span>
                      <span className="text-slate-200 font-medium">{selectedComplaint.department}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Category</span>
                      <span className="text-slate-200 font-medium">{selectedComplaint.category}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Ward / Zone</span>
                      <span className="text-slate-200 font-medium">{selectedComplaint.ward}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Submitted On</span>
                      <span className="font-mono text-slate-200">{selectedComplaint.date}</span>
                    </div>
                  </div>

                  {/* Quick Status Updater */}
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/70 border border-slate-800">
                    <span className="text-slate-300 font-medium">Workflow Status:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {STATUSES.map((st) => (
                        <button
                          key={st}
                          onClick={() => handleUpdateComplaint({ ...selectedComplaint, status: st })}
                          className={`px-2.5 py-1 rounded text-[11px] font-medium border ${
                            selectedComplaint.status === st
                              ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-semibold'
                              : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Related Cluster Complaints */}
                  {selectedComplaint.clusterId && (
                    <div className="p-3 rounded-xl bg-violet-950/20 border border-violet-500/30">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-violet-300">
                          Linked Systemic Cluster: {selectedComplaint.clusterId}
                        </span>
                        <button
                          onClick={() => {
                            setSelectedClusterId(selectedComplaint.clusterId);
                            setSelectedComplaintId(null);
                            setActiveTab('intelligence');
                          }}
                          className="text-cyan-400 hover:underline"
                        >
                          Open Cluster →
                        </button>
                      </div>
                      <div className="space-y-1 text-slate-300">
                        {complaints
                          .filter((c) => c.clusterId === selectedComplaint.clusterId && c.id !== selectedComplaint.id)
                          .slice(0, 3)
                          .map((rel) => (
                            <div key={rel.id} className="truncate text-[11px]">
                              <span className="font-mono text-cyan-400">{rel.id}:</span> {rel.title}
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* Footer Actions */}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                    {deleteConfirmId === selectedComplaint.id ? (
                      <div className="flex items-center gap-2">
                        <span className="text-rose-300">Confirm permanent delete?</span>
                        <button
                          onClick={() => handleDeleteComplaint(selectedComplaint.id)}
                          className="px-2.5 py-1 rounded bg-rose-600 text-white font-semibold"
                        >
                          Yes, Delete
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(null)}
                          className="px-2.5 py-1 rounded bg-slate-800 text-slate-300"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirmId(selectedComplaint.id)}
                        className="inline-flex items-center gap-1.5 text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete Record
                      </button>
                    )}

                    <button
                      onClick={() => setEditingComplaint(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit Details
                    </button>
                  </div>
                </>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleUpdateComplaint(selectedComplaint);
                  }}
                  className="space-y-3"
                >
                  <div>
                    <label className="text-slate-400 block mb-1">Title</label>
                    <input
                      type="text"
                      value={selectedComplaint.title}
                      onChange={(e) =>
                        setComplaints((prev) =>
                          prev.map((c) => (c.id === selectedComplaint.id ? { ...c, title: e.target.value } : c))
                        )
                      }
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Description</label>
                    <textarea
                      rows={3}
                      value={selectedComplaint.description}
                      onChange={(e) =>
                        setComplaints((prev) =>
                          prev.map((c) => (c.id === selectedComplaint.id ? { ...c, description: e.target.value } : c))
                        )
                      }
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-slate-400 block mb-1">Priority</label>
                      <select
                        value={selectedComplaint.priority}
                        onChange={(e) =>
                          setComplaints((prev) =>
                            prev.map((c) => (c.id === selectedComplaint.id ? { ...c, priority: e.target.value } : c))
                          )
                        }
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                      >
                        {PRIORITIES.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-slate-400 block mb-1">Department</label>
                      <select
                        value={selectedComplaint.department}
                        onChange={(e) =>
                          setComplaints((prev) =>
                            prev.map((c) => (c.id === selectedComplaint.id ? { ...c, department: e.target.value } : c))
                          )
                        }
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                      >
                        {DEPARTMENTS.map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingComplaint(false)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300"
                    >
                      Done
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 3: PROPOSE NEW PREVENTIVE INTERVENTION                           */}
      {/* ==================================================================== */}
      {showNewInterventionModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border border-slate-700 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Propose Systemic Preventive Intervention</h2>
              <button onClick={() => setShowNewInterventionModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateIntervention} className="p-6 space-y-3.5 text-xs">
              <div>
                <label className="text-slate-300 block mb-1">Target Root-Cause Cluster</label>
                <select
                  value={newInterventionForm.clusterId}
                  onChange={(e) => setNewInterventionForm({ ...newInterventionForm, clusterId: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                >
                  {enrichedClusters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id} — {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Intervention Title</label>
                <input
                  type="text"
                  required
                  value={newInterventionForm.title}
                  onChange={(e) => setNewInterventionForm({ ...newInterventionForm, title: e.target.value })}
                  placeholder="e.g., Pressure Valve Replacement & Telemetry Automation"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Engineering / Operational Action Plan</label>
                <textarea
                  rows={3}
                  required
                  value={newInterventionForm.recommendedAction}
                  onChange={(e) => setNewInterventionForm({ ...newInterventionForm, recommendedAction: e.target.value })}
                  placeholder="Specify physical repair, schedule change, or policy fix..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 block mb-1">Priority</label>
                  <select
                    value={newInterventionForm.priority}
                    onChange={(e) => setNewInterventionForm({ ...newInterventionForm, priority: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Target Review Date</label>
                  <input
                    type="date"
                    value={newInterventionForm.targetReviewDate}
                    onChange={(e) => setNewInterventionForm({ ...newInterventionForm, targetReviewDate: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowNewInterventionModal(false)}
                  className="px-3 py-1.5 rounded-lg text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold"
                >
                  Create Intervention
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL 4: AI ENGINE TRANSPARENCY & OPTIONAL GEMINI API KEY            */}
      {/* ==================================================================== */}
      {showEngineModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border border-slate-700 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-cyan-400" />
                <h2 className="text-base font-bold text-white">Modular AI Analysis Engine Configuration</h2>
              </div>
              <button onClick={() => setShowEngineModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                <div className="font-semibold text-white">Current Mode: {apiKey ? 'Live Gemini 3 Flash API' : 'Simulated Local Intelligence Engine'}</div>
                <p className="text-slate-400 leading-relaxed">
                  GrievanceLens AI works completely offline with zero paid API requirements using a deterministic semantic + spatial-temporal clustering engine. Optionally enter a Google Gemini API key below to switch intake reasoning to live <code className="text-cyan-300">gemini-3-flash-preview</code> structured outputs.
                </p>
              </div>

              <div>
                <label className="text-slate-300 font-medium block mb-1">Optional Gemini API Key</label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="AIzaSy... (Leave blank for Demo Mode)"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                {apiKey ? (
                  <button
                    onClick={() => setApiKey('')}
                    className="text-amber-300 hover:underline"
                  >
                    Clear Key & Revert to Demo Engine
                  </button>
                ) : (
                  <span className="text-slate-500">No external API key required for demo</span>
                )}
                <button
                  onClick={() => {
                    setShowEngineModal(false);
                    showToast(apiKey ? 'Saved Gemini API key for live intake analysis.' : 'Using Simulated Local Intelligence Engine.');
                  }}
                  className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold"
                >
                  Save & Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}