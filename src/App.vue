<script setup lang="ts">
import { ref } from "vue";
import { Button } from "./components/Button";
import { InputField } from "./components/InputField";
import { SelectMenu } from "./components/SelectMenu";
import { EvaCard } from "./components/EvaCard";
import { SyncProgressBar } from "./components/SyncProgressBar";
import { HexGridBackground } from "./components/HexGridBackground";
import { TargetingContainer } from "./components/TargetingContainer";
import { NavigationTabs } from "./components/NavigationTabs";
import { SeeleMonolith } from "./components/SeeleMonolith";
import { EvaStatusStamp } from "./components/EvaStatusStamp";
import { PatternAlert } from "./components/PatternAlert";
import { PilotCard } from "./components/PilotCard";
import { EvaBarChart } from "./components/EvaBarChart";
import { EvaGauge } from "./components/EvaGauge";
import { EvaPieChart } from "./components/EvaPieChart";
import { SegmentDisplay } from "./components/SegmentDisplay";
import { CountdownTimer } from "./components/CountdownTimer";
import { EmergencyBanner } from "./components/EmergencyBanner";
import { SystemDialog } from "./components/SystemDialog";
import { EvaAccordion, EvaAccordionItem } from "./components/EvaAccordion";
import { TerminalDisplay } from "./components/TerminalDisplay";
import { MagiSystemPanel } from "./components/MagiSystemPanel";
import { SyncRatioChart } from "./components/SyncRatioChart";
import { TargetingReticle } from "./components/TargetingReticle";
import { WireframeLoader } from "./components/WireframeLoader";
import { DataGrid } from "./components/DataGrid";
import { SurveillanceGrid } from "./components/SurveillanceGrid";
import { EvaToastProvider } from "./components/Toast";
import ToastButton from "./ToastButton.vue";

const inputVal = ref("");
const selectVal = ref("");
const activeTab = ref("tab1");
const dialogOpen = ref(false);
const showBanner = ref(false);
const loading = ref(false);

const tabs = [
  { id: "tab1", label: "OPERATIONS" },
  { id: "tab2", label: "DIAGNOSTICS" },
  { id: "tab3", label: "SURVEILLANCE" },
];

const barData = [
  { label: "UNIT-00", value: 78 },
  { label: "UNIT-01", value: 95 },
  { label: "UNIT-02", value: 62 },
  { label: "UNIT-03", value: 41 },
];

const pieData = [
  { label: "A.T. Field", value: 35 },
  { label: "Neural Link", value: 25 },
  { label: "Power Grid", value: 20 },
  { label: "Life Support", value: 15 },
  { label: "Weapons", value: 5 },
];

const terminalLines = [
  "> MAGI SYSTEM BOOT SEQUENCE INITIATED",
  "> CASPAR-3: ONLINE",
  "> BALTHASAR-2: ONLINE",
  "> MELCHIOR-1: ONLINE",
  "> ALL SYSTEMS NOMINAL",
  "> PATTERN ANALYSIS: STANDBY",
  "> A.T. FIELD MONITORING: ACTIVE",
];

const magiVotes = [
  { name: "MELCHIOR-1", status: "accepted" as const },
  { name: "BALTHASAR-2", status: "computing" as const },
  { name: "CASPAR-3", status: "rejected" as const },
];

const gridColumns = [
  { key: "id", header: "ID", width: "80px", sortable: true },
  { key: "designation", header: "DESIGNATION", sortable: true },
  { key: "status", header: "STATUS", sortable: true },
  { key: "sync", header: "SYNC RATE", sortable: true, type: "float" as const },
];

const gridData = [
  { id: "001", designation: "UNIT-00", status: "ACTIVE", sync: "98.7" },
  { id: "002", designation: "UNIT-01", status: "STANDBY", sync: "95.2" },
  { id: "003", designation: "UNIT-02", status: "ACTIVE", sync: "87.4" },
  { id: "004", designation: "UNIT-03", status: "OFFLINE", sync: "0.0" },
  { id: "005", designation: "UNIT-04", status: "TESTING", sync: "72.1" },
];

const feeds = [
  { id: "cam-01", label: "GEOFRONT ENTRY", status: "active" as const },
  { id: "cam-02", label: "CAGE LEVEL-B2", status: "active" as const },
  { id: "cam-03", label: "TERMINAL DOGMA", status: "signal-lost" as const },
  { id: "cam-04", label: "COMMAND CENTER", status: "active" as const },
];

function handleLoading() {
  loading.value = true;
  setTimeout(() => (loading.value = false), 2000);
}
</script>

<template>
  <EvaToastProvider>
    <div class="min-h-screen bg-eva-black text-eva-white">
      <!-- Header -->
      <div class="relative overflow-hidden border-b-2 border-eva-orange bg-eva-dark-gray px-8 py-6">
        <HexGridBackground color="#FF9900" :opacity="0.05" />
        <div class="relative z-10">
          <h1 class="font-eva-display text-4xl uppercase tracking-[0.3em] text-eva-orange">
            NERV HQ -- eva-ui-vue
          </h1>
          <p class="mt-1 font-eva-mono text-xs tracking-wider text-eva-mid-gray">
            VUE 3 COMPONENT LIBRARY // 30 COMPONENTS // ALL SYSTEMS NOMINAL
          </p>
        </div>
      </div>

      <div class="space-y-12 p-8">

        <!-- Section: Form Components -->
        <section>
          <h2 class="mb-6 border-b border-eva-mid-gray pb-2 font-eva-display text-xl uppercase tracking-[0.2em] text-eva-orange">
            FORM COMPONENTS
          </h2>
          <div class="grid grid-cols-3 gap-6">
            <div class="space-y-4">
              <Button variant="primary" @click="handleLoading">PRIMARY</Button>
              <Button variant="secondary">SECONDARY</Button>
              <Button variant="danger">DANGER</Button>
              <Button variant="ghost">GHOST</Button>
              <Button variant="primary" :loading="loading">LOADING</Button>
            </div>
            <div class="space-y-4">
              <InputField v-model="inputVal" label="PILOT NAME" placeholder="Enter designation..." color="orange" />
              <InputField label="ACCESS CODE" type="password" placeholder="********" color="cyan" />
            </div>
            <div>
              <SelectMenu
                v-model="selectVal"
                label="EVA UNIT"
                :options="[
                  { value: 'unit-00', label: 'UNIT-00 (PROTOTYPE)' },
                  { value: 'unit-01', label: 'UNIT-01 (TEST TYPE)' },
                  { value: 'unit-02', label: 'UNIT-02 (PRODUCTION)' },
                ]"
                placeholder="Select unit..."
                color="green"
              />
            </div>
          </div>
        </section>

        <!-- Section: Cards & Containers -->
        <section>
          <h2 class="mb-6 border-b border-eva-mid-gray pb-2 font-eva-display text-xl uppercase tracking-[0.2em] text-eva-orange">
            CARDS & CONTAINERS
          </h2>
          <div class="grid grid-cols-3 gap-6">
            <EvaCard title="OPERATIONS" variant="orange">
              <p class="font-eva-mono text-sm text-eva-white">All EVA units are on standby. No angel activity detected in the last 72 hours.</p>
            </EvaCard>
            <EvaCard title="ALERT STATUS" variant="red">
              <p class="font-eva-mono text-sm text-eva-white">Pattern BLUE confirmed. All pilots report to cages immediately.</p>
            </EvaCard>
            <TargetingContainer>
              <div class="flex h-full items-center justify-center">
                <p class="font-eva-mono text-sm text-eva-cyan">TARGET ACQUIRED</p>
              </div>
            </TargetingContainer>
          </div>
        </section>

        <!-- Section: Navigation -->
        <section>
          <h2 class="mb-6 border-b border-eva-mid-gray pb-2 font-eva-display text-xl uppercase tracking-[0.2em] text-eva-orange">
            NAVIGATION
          </h2>
          <NavigationTabs :tabs="tabs" :active-tab="activeTab" color="orange" @tab-change="activeTab = $event" />
        </section>

        <!-- Section: Progress & Gauges -->
        <section>
          <h2 class="mb-6 border-b border-eva-mid-gray pb-2 font-eva-display text-xl uppercase tracking-[0.2em] text-eva-orange">
            PROGRESS & GAUGES
          </h2>
          <div class="grid grid-cols-2 gap-6">
            <div class="space-y-4">
              <SyncProgressBar :value="85" label="SYNC RATE" />
              <SyncProgressBar :value="45" label="A.T. FIELD" />
              <SyncProgressBar :value="15" label="POWER REMAINING" />
            </div>
            <div class="flex items-center justify-center gap-8">
              <EvaGauge :value="78" :max="100" label="SYNC %" />
            </div>
          </div>
        </section>

        <!-- Section: Charts -->
        <section>
          <h2 class="mb-6 border-b border-eva-mid-gray pb-2 font-eva-display text-xl uppercase tracking-[0.2em] text-eva-orange">
            DATA VISUALIZATION
          </h2>
          <div class="grid grid-cols-2 gap-6">
            <EvaBarChart :bars="barData" title="SYNC RATES BY UNIT" color="cyan" />
            <EvaPieChart :slices="pieData" title="POWER DISTRIBUTION" color="mixed" />
          </div>
        </section>

        <!-- Section: Sync Ratio Chart -->
        <section>
          <h2 class="mb-6 border-b border-eva-mid-gray pb-2 font-eva-display text-xl uppercase tracking-[0.2em] text-eva-orange">
            WAVEFORM ANALYSIS
          </h2>
          <SyncRatioChart title="NEURAL SYNC WAVEFORM" class="h-[250px]" />
        </section>

        <!-- Section: SEELE & Status -->
        <section>
          <h2 class="mb-6 border-b border-eva-mid-gray pb-2 font-eva-display text-xl uppercase tracking-[0.2em] text-eva-orange">
            SEELE & STATUS
          </h2>
          <div class="grid grid-cols-4 gap-4">
            <SeeleMonolith id="01" :is-speaking="true" />
            <SeeleMonolith id="02" />
            <SeeleMonolith id="03" />
            <div class="flex items-center justify-center">
              <EvaStatusStamp text="APPROVED" color="green" :visible="true" />
            </div>
          </div>
        </section>

        <!-- Section: Pattern Alert & Pilot Card -->
        <section>
          <h2 class="mb-6 border-b border-eva-mid-gray pb-2 font-eva-display text-xl uppercase tracking-[0.2em] text-eva-orange">
            PILOT & PATTERN DATA
          </h2>
          <div class="grid grid-cols-2 gap-6">
            <PatternAlert
              designation="SACHIEL"
              pattern="BLUE"
              blood-type="BLUE"
              :visible="true"
              unit="3rd Angel"
            />
            <PilotCard
              designation="FIRST CHILD"
              name="REI AYANAMI"
              unit="UNIT-00"
              plug-number="07"
              check-status="O.K."
              color="cyan"
              :animated="true"
              :fields="[
                { label: 'SYNC RATE', value: '98.7%', status: 'ok' },
                { label: 'MENTAL CONTAMINATION', value: '0.3%', status: 'ok' },
                { label: 'PLUG DEPTH', value: 'A-10', status: 'ok' },
              ]"
            />
          </div>
        </section>

        <!-- Section: Segment Display & Countdown -->
        <section>
          <h2 class="mb-6 border-b border-eva-mid-gray pb-2 font-eva-display text-xl uppercase tracking-[0.2em] text-eva-orange">
            DISPLAYS & TIMERS
          </h2>
          <div class="grid grid-cols-2 gap-6">
            <div class="flex items-center justify-center rounded border border-eva-mid-gray bg-eva-dark-gray p-6">
              <SegmentDisplay :value="42195" format="H:MM:SS" size="lg" color="orange" />
            </div>
            <CountdownTimer :initial-seconds="300" />
          </div>
        </section>

        <!-- Section: Terminal Display -->
        <section>
          <h2 class="mb-6 border-b border-eva-mid-gray pb-2 font-eva-display text-xl uppercase tracking-[0.2em] text-eva-orange">
            TERMINAL
          </h2>
          <TerminalDisplay
            :lines="terminalLines"
            title="MAGI TERMINAL"
            :typewriter="true"
            :type-speed="30"
            color="green"
          />
        </section>

        <!-- Section: MAGI System -->
        <section>
          <h2 class="mb-6 border-b border-eva-mid-gray pb-2 font-eva-display text-xl uppercase tracking-[0.2em] text-eva-orange">
            MAGI SYSTEM
          </h2>
          <MagiSystemPanel :votes="magiVotes" />
        </section>

        <!-- Section: Accordion -->
        <section>
          <h2 class="mb-6 border-b border-eva-mid-gray pb-2 font-eva-display text-xl uppercase tracking-[0.2em] text-eva-orange">
            ACCORDION
          </h2>
          <EvaAccordion :default-open="['section-1']">
            <EvaAccordionItem id="section-1" title="EVANGELION UNIT STATUS" color="cyan">
              <p class="text-eva-white">All units are currently in standby mode. Maintenance cycle 47 complete.</p>
            </EvaAccordionItem>
            <EvaAccordionItem id="section-2" title="ANGEL ENCOUNTER LOG" color="orange">
              <p class="text-eva-white">Last encounter: 14 days ago. Pattern: BLUE. Result: Neutralized.</p>
            </EvaAccordionItem>
            <EvaAccordionItem id="section-3" title="PERSONNEL ROSTER" color="green">
              <p class="text-eva-white">Active pilots: 3. Support staff: 247. NERV Section-1: Fully operational.</p>
            </EvaAccordionItem>
          </EvaAccordion>
        </section>

        <!-- Section: Data Grid -->
        <section>
          <h2 class="mb-6 border-b border-eva-mid-gray pb-2 font-eva-display text-xl uppercase tracking-[0.2em] text-eva-orange">
            DATA GRID
          </h2>
          <DataGrid :columns="gridColumns" :data="gridData" title="EVA UNIT REGISTRY" color="orange" />
        </section>

        <!-- Section: Surveillance Grid -->
        <section>
          <h2 class="mb-6 border-b border-eva-mid-gray pb-2 font-eva-display text-xl uppercase tracking-[0.2em] text-eva-orange">
            SURVEILLANCE
          </h2>
          <SurveillanceGrid :feeds="feeds" :columns="2" color="green" title="GEOFRONT MONITORING" />
        </section>

        <!-- Section: Targeting Reticle -->
        <section>
          <h2 class="mb-6 border-b border-eva-mid-gray pb-2 font-eva-display text-xl uppercase tracking-[0.2em] text-eva-orange">
            TARGETING SYSTEM
          </h2>
          <div class="flex justify-center">
            <TargetingReticle
              mode="MODE:SHOOT"
              :coordinates="{ x: '139.7', y: '35.6', z: '0.0' }"
              target-label="TARGET-A"
              color="red"
              :size="350"
              :readouts="[
                { label: 'DIST', value: '2.4km' },
                { label: 'VEL', value: '0m/s' },
              ]"
            />
          </div>
        </section>

        <!-- Section: Loaders -->
        <section>
          <h2 class="mb-6 border-b border-eva-mid-gray pb-2 font-eva-display text-xl uppercase tracking-[0.2em] text-eva-orange">
            LOADERS
          </h2>
          <div class="flex items-center justify-center gap-12">
            <WireframeLoader color="cyan" :size="80" />
            <WireframeLoader color="orange" :size="64" />
            <WireframeLoader color="green" :size="48" />
          </div>
        </section>

        <!-- Section: Emergency & Dialog -->
        <section>
          <h2 class="mb-6 border-b border-eva-mid-gray pb-2 font-eva-display text-xl uppercase tracking-[0.2em] text-eva-orange">
            ALERTS & DIALOGS
          </h2>
          <div class="flex gap-4">
            <Button variant="danger" @click="showBanner = !showBanner">
              {{ showBanner ? "DISMISS" : "TRIGGER" }} EMERGENCY
            </Button>
            <Button variant="primary" @click="dialogOpen = true">OPEN DIALOG</Button>
            <ToastButton />
          </div>
          <EmergencyBanner
            text="ANGEL DETECTED"
            subtext="ALL PERSONNEL TO BATTLE STATIONS"
            :visible="showBanner"
            severity="critical"
            class="mt-4"
          />
          <SystemDialog
            :open="dialogOpen"
            title="CONFIRM OPERATION"
            severity="warning"
            @accept="dialogOpen = false"
            @decline="dialogOpen = false"
            @close="dialogOpen = false"
          >
            <p>Initiate EVA Unit-01 launch sequence? This action requires MAGI authorization.</p>
          </SystemDialog>
        </section>

      </div>
    </div>
  </EvaToastProvider>
</template>

