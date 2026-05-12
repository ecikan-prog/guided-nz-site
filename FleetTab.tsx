import { useState, useRef, useEffect, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import {
  ClipboardCheck, Car, Plus, Eye, Trash2, Edit, Loader2, CheckCircle, XCircle,
  AlertTriangle, Download, Camera, ChevronLeft, Search, Filter, Mail
} from "lucide-react";

type FleetView = "overview" | "vehicles" | "addVehicle" | "editVehicle" | "newInspection" | "inspections" | "inspectionDetail" | "rentalAgreement";

const BODY_STYLES = ["SUV", "Sedan", "Van", "Hatchback", "Ute", "Wagon", "Minibus"];
const FUEL_TYPES = ["Petrol", "Diesel", "Hybrid", "Electric"];
const TRANSMISSIONS = ["Automatic", "Manual"];
const VEHICLE_STATUSES = ["available", "in_use", "maintenance", "retired"];

const CHECKLIST_ITEMS = [
  { key: "time_wheels", label: "Time / Wheels" },
  { key: "fuel_level", label: "Fuel Level" },
  { key: "brakes", label: "Brakes" },
  { key: "steering", label: "Steering" },
  { key: "engine_oil", label: "Engine Oil" },
  { key: "engine", label: "Engine" },
  { key: "body", label: "Body" },
  { key: "licence_plates", label: "Licence Plates" },
  { key: "handtruck", label: "Handtruck" },
  { key: "glasses", label: "Glasses" },
  { key: "wiper_blades", label: "Wiper Blades" },
  { key: "wiper_fluids", label: "Wiper Fluids" },
  { key: "side_mirrors", label: "Side Mirrors" },
  { key: "k10_mirrors", label: "K10 Mirrors" },
  { key: "van_spill_first_aid_kit", label: "Van/Spill/First Aid Kit" },
  { key: "refrigeration_unit", label: "Refrigeration unit (on road)" },
  { key: "reg_insurance_map_passport", label: "Reg/Insurance/Map Passport" },
  { key: "headlights", label: "Headlights" },
  { key: "turn_signals", label: "Turn signals" },
  { key: "marker_lights", label: "Marker lights" },
  { key: "tail_brake_lights", label: "Tail/Brake lights" },
];

const DAMAGE_SECTIONS = [
  { key: "rightSide", label: "Right Side Damage" },
  { key: "leftSide", label: "Left Side Damage" },
  { key: "backFront", label: "Back & Front Damage" },
  { key: "interior", label: "Interior Damage" },
] as const;

type ChecklistValue = "working" | "not_working" | "na";

// ─── Signature Pad Component ─────────────────────────────────
function SignaturePad({ onSave, label }: { onSave: (dataUrl: string) => void; label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  const getPos = (e: React.TouchEvent | React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if ("touches" in e) {
      return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
    }
    return { x: (e as React.MouseEvent).clientX - rect.left, y: (e as React.MouseEvent).clientY - rect.top };
  };

  const startDraw = (e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasDrawn(true);
  };

  const draw = (e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault();
    if (!isDrawing) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#1a1a2e";
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const endDraw = () => {
    setIsDrawing(false);
    if (canvasRef.current && hasDrawn) {
      onSave(canvasRef.current.toDataURL("image/png"));
    }
  };

  const clear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
    onSave("");
  };

  return (
    <div>
      <Label className="text-sm font-semibold">{label}</Label>
      <div className="mt-1 border-2 border-[#2980b9] rounded-lg overflow-hidden bg-white">
        <canvas
          ref={canvasRef}
          width={340}
          height={150}
          className="w-full touch-none cursor-crosshair"
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={endDraw}
        />
      </div>
      <Button variant="outline" size="sm" onClick={clear} className="mt-1 text-xs">
        Clear Signature
      </Button>
    </div>
  );
}

// ─── Photo Upload Component ──────────────────────────────────
function DamagePhotoUpload({ label, photos, onUpload, uploading }: {
  label: string;
  photos: string[];
  onUpload: (file: File) => void;
  uploading: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="bg-[#fef9e7] rounded-lg p-4 border border-yellow-200">
      <h4 className="font-semibold text-gray-800 mb-3">{label}:</h4>
      <div className="grid grid-cols-2 gap-3">
        {photos.map((url, i) => (
          <div key={i} className="relative">
            <img src={url} alt={`${label} ${i + 1}`} className="w-full h-32 object-cover rounded-lg border" />
          </div>
        ))}
        {photos.length < 2 && (
          <button
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="h-32 border-2 border-dashed border-yellow-400 rounded-lg flex flex-col items-center justify-center gap-2 hover:bg-yellow-50 transition-colors"
          >
            {uploading ? <Loader2 className="w-6 h-6 animate-spin text-yellow-600" /> : <Camera className="w-6 h-6 text-yellow-600" />}
            <span className="text-xs text-yellow-700">{uploading ? "Uploading..." : "Add Photo"}</span>
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
       
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onUpload(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}

// ─── Main FleetTab Component ─────────────────────────────────
export default function FleetTab() {
  const [view, setView] = useState<FleetView>("overview");
  const [editVehicleId, setEditVehicleId] = useState<number | null>(null);
  const [viewInspectionId, setViewInspectionId] = useState<number | null>(null);
  const [inspectionForRental, setInspectionForRental] = useState<number | null>(null);
  const [deleteVehicleId, setDeleteVehicleId] = useState<number | null>(null);

  const utils = trpc.useUtils();
  const { data: stats } = trpc.fleet.stats.useQuery();
  const { data: vehicles = [] } = trpc.fleet.vehicles.list.useQuery();
  const { data: inspections = [] } = trpc.fleet.inspections.list.useQuery();

  return (
    <div className="space-y-6">
      {/* Back button for sub-views */}
      {view !== "overview" && (
        <Button variant="outline" size="sm" onClick={() => {
          if (view === "rentalAgreement" && inspectionForRental) {
            setView("inspectionDetail");
          } else {
            setView("overview");
          }
        }}>
          <ChevronLeft className="w-4 h-4 mr-1" /> Back
        </Button>
      )}

      {view === "overview" && (
        <OverviewView
          stats={stats}
          onViewInspections={() => setView("inspections")}
          onViewVehicles={() => setView("vehicles")}
          onAddVehicle={() => setView("addVehicle")}
          onNewInspection={() => setView("newInspection")}
        />
      )}

      {view === "vehicles" && (
        <VehiclesView
          vehicles={vehicles}
          onEdit={(id) => { setEditVehicleId(id); setView("editVehicle"); }}
          onDelete={setDeleteVehicleId}
          onAdd={() => setView("addVehicle")}
        />
      )}

      {(view === "addVehicle" || view === "editVehicle") && (
        <VehicleForm
          vehicleId={view === "editVehicle" ? editVehicleId : null}
          onDone={() => { setView("vehicles"); utils.fleet.vehicles.list.invalidate(); utils.fleet.stats.invalidate(); }}
        />
      )}

      {view === "newInspection" && (
        <InspectionForm
          vehicles={vehicles}
          onDone={(inspectionId) => {
            utils.fleet.inspections.list.invalidate();
            utils.fleet.stats.invalidate();
            if (inspectionId) {
              setViewInspectionId(inspectionId);
              setInspectionForRental(inspectionId);
              setView("rentalAgreement");
            } else {
              setView("overview");
            }
          }}
        />
      )}

      {view === "inspections" && (
        <InspectionsView
          inspections={inspections}
          onViewDetail={(id) => { setViewInspectionId(id); setView("inspectionDetail"); }}
        />
      )}

      {view === "inspectionDetail" && viewInspectionId && (
        <InspectionDetailView
          inspectionId={viewInspectionId}
          onRentalAgreement={() => { setInspectionForRental(viewInspectionId); setView("rentalAgreement"); }}
        />
      )}

      {view === "rentalAgreement" && inspectionForRental && (
        <RentalAgreementForm
          inspectionId={inspectionForRental}
          onDone={() => { setView("inspectionDetail"); utils.fleet.rentals.list.invalidate(); }}
        />
      )}

      {/* Delete confirmation */}
      <DeleteVehicleDialog
        vehicleId={deleteVehicleId}
        onClose={() => setDeleteVehicleId(null)}
        onDeleted={() => { setDeleteVehicleId(null); utils.fleet.vehicles.list.invalidate(); utils.fleet.stats.invalidate(); }}
      />
    </div>
  );
}

// ─── Overview Dashboard ──────────────────────────────────────
function OverviewView({ stats, onViewInspections, onViewVehicles, onAddVehicle, onNewInspection }: {
  stats: any;
  onViewInspections: () => void;
  onViewVehicles: () => void;
  onAddVehicle: () => void;
  onNewInspection: () => void;
}) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Fleet Management</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <ClipboardCheck className="w-8 h-8 text-blue-500" />
              <span className="text-3xl font-bold text-gray-900">{stats?.totalInspections ?? 0}</span>
            </div>
            <p className="text-sm text-gray-600 font-medium">Total Inspections</p>
            <Button variant="outline" size="sm" className="mt-3 w-full" onClick={onViewInspections}>
              View All
            </Button>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <Car className="w-8 h-8 text-green-500" />
              <span className="text-3xl font-bold text-gray-900">{stats?.totalVehicles ?? 0}</span>
            </div>
            <p className="text-sm text-gray-600 font-medium">Total Vehicles</p>
            <Button variant="outline" size="sm" className="mt-3 w-full" onClick={onViewVehicles}>
              View
            </Button>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500 bg-purple-50/50">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <Plus className="w-8 h-8 text-purple-500" />
            </div>
            <p className="text-sm text-gray-600 font-medium mb-1">Add Vehicle</p>
            <p className="text-xs text-gray-500 mb-3">Register a new vehicle to the fleet</p>
            <Button size="sm" className="w-full bg-purple-600 hover:bg-purple-700" onClick={onAddVehicle}>
              <Plus className="w-4 h-4 mr-1" /> Add Vehicle
            </Button>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500 bg-orange-50/50">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <ClipboardCheck className="w-8 h-8 text-orange-500" />
            </div>
            <p className="text-sm text-gray-600 font-medium mb-1">New Inspection</p>
            <p className="text-xs text-gray-500 mb-3">Start a pre-check vehicle form</p>
            <Button size="sm" className="w-full bg-orange-600 hover:bg-orange-700" onClick={onNewInspection}>
              Start
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Quick stats */}
      {stats && (stats.passCount > 0 || stats.failCount > 0) && (
        <div className="mt-6 grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-green-500" />
              <div>
                <p className="text-2xl font-bold text-green-600">{stats.passCount}</p>
                <p className="text-xs text-gray-500">Passed Inspections</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <XCircle className="w-6 h-6 text-red-500" />
              <div>
                <p className="text-2xl font-bold text-red-600">{stats.failCount}</p>
                <p className="text-xs text-gray-500">Failed Inspections</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

// ─── Vehicles List View ──────────────────────────────────────
function VehiclesView({ vehicles, onEdit, onDelete, onAdd }: {
  vehicles: any[];
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onAdd: () => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900">Fleet Vehicles</h2>
        <Button size="sm" onClick={onAdd}><Plus className="w-4 h-4 mr-1" /> Add Vehicle</Button>
      </div>
      {vehicles.length === 0 ? (
        <Card><CardContent className="p-8 text-center text-gray-500">No vehicles registered yet. Add your first vehicle to get started.</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {vehicles.map(v => (
            <Card key={v.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-gray-900">{v.year} {v.make} {v.model}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        v.status === "available" ? "bg-green-100 text-green-700" :
                        v.status === "in_use" ? "bg-blue-100 text-blue-700" :
                        v.status === "maintenance" ? "bg-yellow-100 text-yellow-700" :
                        "bg-gray-100 text-gray-700"
                      }`}>
                        {v.status === "in_use" ? "In Use" : v.status.charAt(0).toUpperCase() + v.status.slice(1)}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-gray-500">
                      <span>Rego: <strong>{v.registration}</strong></span>
                      <span>{v.bodyStyle}</span>
                      <span>{v.fuel}</span>
                      <span>{v.transmission}</span>
                      {v.colour && <span>{v.colour}</span>}
                      <span>{v.currentOdometerKm?.toLocaleString()} km</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => onEdit(v.id)}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700" onClick={() => onDelete(v.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Vehicle Add/Edit Form ───────────────────────────────────
function VehicleForm({ vehicleId, onDone }: { vehicleId: number | null; onDone: () => void }) {
  const { data: existing } = trpc.fleet.vehicles.getById.useQuery({ id: vehicleId! }, { enabled: !!vehicleId });
  const [form, setForm] = useState({
    make: "", model: "", year: new Date().getFullYear(), registration: "",
    bodyStyle: "SUV", fuel: "Petrol", transmission: "Automatic",
    colour: "", seats: 5, currentOdometerKm: 0, status: "available", notes: "",
  });

  useEffect(() => {
    if (existing) {
      setForm({
        make: existing.make, model: existing.model, year: existing.year,
        registration: existing.registration, bodyStyle: existing.bodyStyle,
        fuel: existing.fuel, transmission: existing.transmission,
        colour: existing.colour || "", seats: existing.seats,
        currentOdometerKm: existing.currentOdometerKm, status: existing.status,
        notes: existing.notes || "",
      });
    }
  }, [existing]);

  const createMut = trpc.fleet.vehicles.create.useMutation({ onSuccess: () => { toast.success("Vehicle added"); onDone(); } });
  const updateMut = trpc.fleet.vehicles.update.useMutation({ onSuccess: () => { toast.success("Vehicle updated"); onDone(); } });
  const saving = createMut.isPending || updateMut.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.make || !form.model || !form.registration) {
      toast.error("Make, Model, and Registration are required");
      return;
    }
    if (vehicleId) {
      updateMut.mutate({ id: vehicleId, ...form });
    } else {
      createMut.mutate(form);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-900 mb-4">{vehicleId ? "Edit Vehicle" : "Add New Vehicle"}</h2>
      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><Label>Make *</Label><Input value={form.make} onChange={e => setForm(f => ({ ...f, make: e.target.value }))} placeholder="e.g. Nissan" /></div>
              <div><Label>Model *</Label><Input value={form.model} onChange={e => setForm(f => ({ ...f, model: e.target.value }))} placeholder="e.g. Lefasta" /></div>
              <div><Label>Year</Label><Input type="number" value={form.year} onChange={e => setForm(f => ({ ...f, year: parseInt(e.target.value) || 2024 }))} /></div>
              <div><Label>Car Plate (Rego) *</Label><Input value={form.registration} onChange={e => setForm(f => ({ ...f, registration: e.target.value.toUpperCase() }))} placeholder="e.g. RPN985" /></div>
              <div>
                <Label>Body Style</Label>
                <select className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm" value={form.bodyStyle} onChange={e => setForm(f => ({ ...f, bodyStyle: e.target.value }))}>
                  {BODY_STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <Label>Fuel</Label>
                <select className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm" value={form.fuel} onChange={e => setForm(f => ({ ...f, fuel: e.target.value }))}>
                  {FUEL_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <Label>Transmission</Label>
                <select className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm" value={form.transmission} onChange={e => setForm(f => ({ ...f, transmission: e.target.value }))}>
                  {TRANSMISSIONS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div><Label>Colour</Label><Input value={form.colour} onChange={e => setForm(f => ({ ...f, colour: e.target.value }))} placeholder="e.g. Grey" /></div>
              <div><Label>Seats</Label><Input type="number" value={form.seats} onChange={e => setForm(f => ({ ...f, seats: parseInt(e.target.value) || 5 }))} /></div>
              <div><Label>Current Odometer (km)</Label><Input type="number" value={form.currentOdometerKm} onChange={e => setForm(f => ({ ...f, currentOdometerKm: parseInt(e.target.value) || 0 }))} /></div>
              <div>
                <Label>Status</Label>
                <select className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                  {VEHICLE_STATUSES.map(s => <option key={s} value={s}>{s === "in_use" ? "In Use" : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
              </div>
            </div>
            <div><Label>Notes</Label><Textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2} /></div>
            <Button type="submit" disabled={saving} className="w-full sm:w-auto">
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {vehicleId ? "Update Vehicle" : "Add Vehicle"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Pre-Check Inspection Form ───────────────────────────────
function InspectionForm({ vehicles, onDone }: { vehicles: any[]; onDone: (inspectionId?: number) => void }) {
  const [selectedVehicleId, setSelectedVehicleId] = useState<number | null>(null);
  const [inspectorName, setInspectorName] = useState("");
  const [inspectionDate, setInspectionDate] = useState(new Date().toISOString().split("T")[0]);
  const [mileage, setMileage] = useState(0);
  const [notes, setNotes] = useState("");
  const [checklist, setChecklist] = useState<Record<string, ChecklistValue>>(() => {
    const init: Record<string, ChecklistValue> = {};
    CHECKLIST_ITEMS.forEach(item => { init[item.key] = "working"; });
    return init;
  });
  const [damagePhotos, setDamagePhotos] = useState<Record<string, string[]>>({
    rightSide: [], leftSide: [], backFront: [], interior: [],
  });
  const [uploading, setUploading] = useState<string | null>(null);

  const selectedVehicle = vehicles.find(v => v.id === selectedVehicleId);
  const uploadPhoto = trpc.fleet.inspections.uploadPhoto.useMutation();
  const createInspection = trpc.fleet.inspections.create.useMutation();

  // Auto-fill mileage from vehicle
  useEffect(() => {
    if (selectedVehicle) {
      setMileage(selectedVehicle.currentOdometerKm);
    }
  }, [selectedVehicle]);

  // Try to get admin name from session
  const { data: session } = trpc.adminAuth.checkSession.useQuery();
  useEffect(() => {
    if (session?.authenticated && session.adminName && !inspectorName) {
      setInspectorName(session.adminName);
    }
  }, [session]);

  const handlePhotoUpload = async (section: string, file: File) => {
    setUploading(section);
    try {
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve) => {
        reader.onload = () => resolve((reader.result as string).split(",")[1]);
        reader.readAsDataURL(file);
      });
      const result = await uploadPhoto.mutateAsync({
        fileName: file.name,
        fileBase64: base64,
        contentType: file.type,
      });
      setDamagePhotos(prev => ({
        ...prev,
        [section]: [...(prev[section] || []), result.url],
      }));
      toast.success("Photo uploaded");
    } catch {
      toast.error("Failed to upload photo");
    } finally {
      setUploading(null);
    }
  };

  const passedItems = Object.values(checklist).filter(v => v === "working").length;
  const totalItems = CHECKLIST_ITEMS.length;
  const hasFailures = Object.values(checklist).some(v => v === "not_working");

  const handleSubmit = async () => {
    if (!selectedVehicleId) { toast.error("Please select a vehicle"); return; }
    if (!inspectorName.trim()) { toast.error("Inspector name is required"); return; }

    try {
      const result = await createInspection.mutateAsync({
        fleetVehicleId: selectedVehicleId,
        inspectorName: inspectorName.trim(),
        odometerKm: mileage,
        result: hasFailures ? "fail" : "pass",
        checklist: JSON.stringify(checklist),
        passedItems,
        totalItems,
        notes: notes.trim() || undefined,
        damagePhotos: JSON.stringify(damagePhotos),
      });
      toast.success("Inspection saved! Proceed to rental agreement.");
      onDone(result.id);
    } catch {
      toast.error("Failed to save inspection");
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header matching PDF style */}
      <div className="text-center mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Vehicle Rental & Inspection Form</h1>
        <div className="h-1 bg-[#1a5276] mt-2 rounded" />
      </div>

      {/* Form ID */}
      <div className="bg-gray-50 rounded-lg p-3 text-center mb-6">
        <span className="text-sm text-gray-500">Form ID: </span>
        <span className="font-semibold">#{(Math.floor(Math.random() * 900) + 100)}</span>
      </div>

      {/* PRE-CHECK VEHICLE INSPECTION header */}
      <div className="bg-[#1a5276] text-white rounded-lg px-4 py-3 mb-6 flex items-center gap-2">
        <span className="text-lg">🔍</span>
        <h2 className="text-lg font-bold">PRE-CHECK VEHICLE INSPECTION</h2>
      </div>

      {/* Inspector & Date */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <div>
          <Label className="font-semibold text-gray-700">Inspector Name:</Label>
          <Input value={inspectorName} onChange={e => setInspectorName(e.target.value)} className="mt-1 bg-gray-50" />
        </div>
        <div>
          <Label className="font-semibold text-gray-700">Inspection Date:</Label>
          <Input type="date" value={inspectionDate} onChange={e => setInspectionDate(e.target.value)} className="mt-1 bg-gray-50" />
        </div>
      </div>

      {/* Mileage */}
      <div className="mb-4">
        <Label className="font-semibold text-gray-700">Mileage Begin:</Label>
        <Input type="number" value={mileage} onChange={e => setMileage(parseInt(e.target.value) || 0)} className="mt-1 bg-gray-50" />
      </div>

      {/* Vehicle Selection */}
      <div className="mb-4">
        <Label className="font-semibold text-gray-700">Select Vehicle:</Label>
        <select
          className="w-full h-10 rounded-md border border-input bg-gray-50 px-3 text-sm mt-1"
          value={selectedVehicleId ?? ""}
          onChange={e => setSelectedVehicleId(parseInt(e.target.value) || null)}
        >
          <option value="">-- Select a vehicle --</option>
          {vehicles.filter(v => v.status !== "retired").map(v => (
            <option key={v.id} value={v.id}>{v.year} {v.make} {v.model} — {v.registration}</option>
          ))}
        </select>
      </div>

      {/* Auto-filled vehicle details */}
      {selectedVehicle && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div><Label className="font-semibold text-gray-700">Make:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{selectedVehicle.make}</div></div>
          <div><Label className="font-semibold text-gray-700">Model:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{selectedVehicle.model}</div></div>
          <div><Label className="font-semibold text-gray-700">Year:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{selectedVehicle.year || "N/A"}</div></div>
          <div><Label className="font-semibold text-gray-700">Car Plate:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{selectedVehicle.registration}</div></div>
          <div><Label className="font-semibold text-gray-700">Body Style:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{selectedVehicle.bodyStyle}</div></div>
          <div><Label className="font-semibold text-gray-700">Fuel:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{selectedVehicle.fuel}</div></div>
          <div><Label className="font-semibold text-gray-700">Transmission:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{selectedVehicle.transmission}</div></div>
        </div>
      )}

      {/* Inspection Checklist */}
      <div className="mb-6">
        <h3 className="font-semibold text-gray-700 text-lg mb-3">Inspection Results:</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {CHECKLIST_ITEMS.map(item => (
            <div key={item.key} className="flex items-center gap-3 border-l-4 border-l-green-500 bg-white rounded-r-lg p-3 shadow-sm">
              <span className="font-medium text-gray-800 text-sm flex-1">{item.label}:</span>
              <div className="flex gap-1">
                {(["working", "not_working", "na"] as ChecklistValue[]).map(val => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setChecklist(prev => ({ ...prev, [item.key]: val }))}
                    className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                      checklist[item.key] === val
                        ? val === "working" ? "bg-green-500 text-white"
                          : val === "not_working" ? "bg-red-500 text-white"
                          : "bg-gray-500 text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {val === "working" ? "Working" : val === "not_working" ? "Not Working" : "N/A"}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Damage Photos */}
      <div className="space-y-4 mb-6">
        {DAMAGE_SECTIONS.map(section => (
          <DamagePhotoUpload
            key={section.key}
            label={section.label}
            photos={damagePhotos[section.key] || []}
            onUpload={(file) => handlePhotoUpload(section.key, file)}
            uploading={uploading === section.key}
          />
        ))}
      </div>

      {/* Notes */}
      <div className="mb-6">
        <Label className="font-semibold text-gray-700">Notes / Comments:</Label>
        <Textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} className="mt-1" placeholder="Any additional notes about the vehicle condition..." />
      </div>

      {/* Result summary */}
      <div className={`rounded-lg p-4 mb-6 flex items-center gap-3 ${hasFailures ? "bg-red-50 border border-red-200" : "bg-green-50 border border-green-200"}`}>
        {hasFailures ? <XCircle className="w-6 h-6 text-red-500" /> : <CheckCircle className="w-6 h-6 text-green-500" />}
        <div>
          <p className="font-semibold text-sm">{hasFailures ? "FAIL" : "PASS"} — {passedItems}/{totalItems} items working</p>
          {hasFailures && (
            <p className="text-xs text-red-600 mt-1">
              Issues: {Object.entries(checklist).filter(([, v]) => v === "not_working").map(([k]) => CHECKLIST_ITEMS.find(i => i.key === k)?.label).join(", ")}
            </p>
          )}
        </div>
      </div>

      {/* Submit */}
      <Button
        onClick={handleSubmit}
        disabled={createInspection.isPending || !selectedVehicleId}
        className="w-full bg-[#1a5276] hover:bg-[#154360] text-white py-3 text-lg"
      >
        {createInspection.isPending && <Loader2 className="w-5 h-5 mr-2 animate-spin" />}
        Save Inspection & Continue to Rental Agreement
      </Button>
    </div>
  );
}

// ─── Inspections List View ───────────────────────────────────
function InspectionsView({ inspections, onViewDetail }: { inspections: any[]; onViewDetail: (id: number) => void }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterResult, setFilterResult] = useState<string>("all");
  const [filterVehicle, setFilterVehicle] = useState<string>("all");
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  const utils = trpc.useUtils();
  const deleteInspection = trpc.fleet.inspections.delete.useMutation({
    onSuccess: () => {
      utils.fleet.inspections.list.invalidate();
      utils.fleet.stats.invalidate();
      toast.success("Inspection deleted");
      setDeleteConfirmId(null);
    },
    onError: () => {
      toast.error("Failed to delete inspection");
      setDeleteConfirmId(null);
    },
  });
  const downloadPdf = trpc.fleet.inspections.downloadPdf.useMutation();

  const handleDownloadPdf = async (e: React.MouseEvent, inspectionId: number) => {
    e.stopPropagation();
    setDownloadingId(inspectionId);
    try {
      const result = await downloadPdf.mutateAsync({ id: inspectionId });
      // Decode base64 and trigger browser download
      const byteChars = atob(result.base64);
      const byteNums = new Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) byteNums[i] = byteChars.charCodeAt(i);
      const blob = new Blob([new Uint8Array(byteNums)], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = result.filename;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("PDF downloaded");
    } catch {
      toast.error("Failed to generate PDF");
    } finally {
      setDownloadingId(null);
    }
  };

  const { data: vehicles = [] } = trpc.fleet.vehicles.list.useQuery();
  const { data: csvData } = trpc.fleet.inspections.exportCsv.useQuery();

  const filtered = inspections.filter(i => {
    if (filterResult !== "all" && i.result !== filterResult) return false;
    if (filterVehicle !== "all" && String(i.fleetVehicleId) !== filterVehicle) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const v = i.vehicle;
      const searchStr = `${v?.make} ${v?.model} ${v?.registration} ${i.inspectorName}`.toLowerCase();
      if (!searchStr.includes(term)) return false;
    }
    return true;
  });

  const exportCsv = () => {
    if (!csvData || csvData.length === 0) { toast.error("No data to export"); return; }
    const headers = Object.keys(csvData[0]);
    const rows = csvData.map(row => headers.map(h => `"${String((row as any)[h]).replace(/"/g, '""')}"`).join(","));
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fleet-inspections-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported");
  };

  return (
    <>
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <h2 className="text-xl font-bold text-gray-900">Inspection History</h2>
        <Button variant="outline" size="sm" onClick={exportCsv}>
          <Download className="w-4 h-4 mr-1" /> Export CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <Input placeholder="Search vehicle or inspector..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9" />
        </div>
        <select className="h-10 rounded-md border border-input bg-background px-3 text-sm" value={filterResult} onChange={e => setFilterResult(e.target.value)}>
          <option value="all">All Results</option>
          <option value="pass">Pass Only</option>
          <option value="fail">Fail Only</option>
        </select>
        <select className="h-10 rounded-md border border-input bg-background px-3 text-sm" value={filterVehicle} onChange={e => setFilterVehicle(e.target.value)}>
          <option value="all">All Vehicles</option>
          {vehicles.map(v => <option key={v.id} value={String(v.id)}>{v.registration} — {v.make} {v.model}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <Card><CardContent className="p-8 text-center text-gray-500">No inspections found.</CardContent></Card>
      ) : (
        <div className="space-y-3">
          {filtered.map(i => (
            <Card key={i.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => onViewDetail(i.id)}>
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-gray-900">#{i.id}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        i.result === "pass" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                      }`}>
                        {i.result === "pass" ? "PASS" : "FAIL"}
                      </span>
                      {i.vehicle && <span className="text-sm text-gray-600">{i.vehicle.year} {i.vehicle.make} {i.vehicle.model} ({i.vehicle.registration})</span>}
                    </div>
                    <div className="flex flex-wrap gap-x-4 text-sm text-gray-500 mt-1">
                      <span>Inspector: {i.inspectorName}</span>
                      <span>{new Date(i.inspectedAt).toLocaleDateString("en-NZ")}</span>
                      <span>{i.passedItems}/{i.totalItems} items passed</span>
                      <span>{i.odometerKm.toLocaleString()} km</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                    <Button variant="outline" size="sm" onClick={() => onViewDetail(i.id)}>
                      <Eye className="w-4 h-4 mr-1" /> View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => handleDownloadPdf(e, i.id)}
                      disabled={downloadingId === i.id}
                      title="Download rental agreement PDF"
                    >
                      {downloadingId === i.id
                        ? <Loader2 className="w-4 h-4 animate-spin" />
                        : <Download className="w-4 h-4 mr-1" />}
                      {downloadingId === i.id ? "" : "PDF"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                      onClick={(e) => { e.stopPropagation(); setDeleteConfirmId(i.id); }}
                      title="Delete inspection"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>

    {/* Delete confirmation dialog */}
    <AlertDialog open={deleteConfirmId !== null} onOpenChange={(open) => { if (!open) setDeleteConfirmId(null); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Inspection #{deleteConfirmId}?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete the inspection record and any linked rental agreement.
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="bg-red-600 hover:bg-red-700"
            onClick={() => deleteConfirmId && deleteInspection.mutate({ id: deleteConfirmId })}
            disabled={deleteInspection.isPending}
          >
            {deleteInspection.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    </>
  );
}

// ─── Inspection Detail View (PDF-like report) ────────────────
function InspectionDetailView({ inspectionId, onRentalAgreement }: { inspectionId: number; onRentalAgreement: () => void }) {
  const { data, isLoading } = trpc.fleet.inspections.getById.useQuery({ id: inspectionId });

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-gray-400" /></div>;
  if (!data) return <div className="text-center py-12 text-gray-500">Inspection not found</div>;

  const checklist = JSON.parse(data.checklist || "{}");
  const damagePhotos = JSON.parse(data.damagePhotos || "{}");
  const vehicle = data.vehicle;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Vehicle Rental & Inspection Form</h1>
        <div className="h-1 bg-[#1a5276] mt-2 rounded" />
      </div>

      <div className="bg-gray-50 rounded-lg p-3 text-center mb-6">
        <span className="text-sm text-gray-500">Form ID: </span>
        <span className="font-semibold">#{data.id}</span>
      </div>

      {/* PRE-CHECK header */}
      <div className="bg-[#1a5276] text-white rounded-lg px-4 py-3 mb-6 flex items-center gap-2">
        <span className="text-lg">🔍</span>
        <h2 className="text-lg font-bold">PRE-CHECK VEHICLE INSPECTION</h2>
      </div>

      {/* Inspector & Date */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <div><Label className="font-semibold text-gray-700">Inspector Name:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{data.inspectorName}</div></div>
        <div><Label className="font-semibold text-gray-700">Inspection Date:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{new Date(data.inspectedAt).toLocaleDateString("en-NZ")}</div></div>
      </div>
      <div className="mb-4">
        <Label className="font-semibold text-gray-700">Mileage Begin:</Label>
        <div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{data.odometerKm.toLocaleString()}</div>
      </div>

      {/* Vehicle details */}
      {vehicle && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div><Label className="font-semibold text-gray-700">Make:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{vehicle.make}</div></div>
          <div><Label className="font-semibold text-gray-700">Model:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{vehicle.model}</div></div>
          <div><Label className="font-semibold text-gray-700">Year:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{vehicle.year || "N/A"}</div></div>
          <div><Label className="font-semibold text-gray-700">Car Plate:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{vehicle.registration}</div></div>
          <div><Label className="font-semibold text-gray-700">Body Style:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{vehicle.bodyStyle}</div></div>
          <div><Label className="font-semibold text-gray-700">Fuel:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{vehicle.fuel}</div></div>
          <div><Label className="font-semibold text-gray-700">Transmission:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{vehicle.transmission}</div></div>
        </div>
      )}

      {/* Checklist results */}
      <h3 className="font-semibold text-gray-700 text-lg mb-3">Inspection Results:</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
        {CHECKLIST_ITEMS.map(item => {
          const val = checklist[item.key] || "na";
          return (
            <div key={item.key} className={`flex items-center gap-2 border-l-4 ${
              val === "working" ? "border-l-green-500" : val === "not_working" ? "border-l-red-500" : "border-l-gray-400"
            } bg-white rounded-r-lg p-3 shadow-sm`}>
              <span className="font-medium text-gray-800 text-sm flex-1">{item.label}:</span>
              <span className={`text-sm font-medium ${
                val === "working" ? "text-green-600" : val === "not_working" ? "text-red-600" : "text-gray-500"
              }`}>
                {val === "working" ? "Working" : val === "not_working" ? "Not Working" : "N/A"}
              </span>
            </div>
          );
        })}
      </div>

      {/* Damage photos */}
      {DAMAGE_SECTIONS.map(section => {
        const photos = damagePhotos[section.key] || [];
        if (photos.length === 0) return null;
        return (
          <div key={section.key} className="bg-[#fef9e7] rounded-lg p-4 border border-yellow-200 mb-4">
            <h4 className="font-semibold text-gray-800 mb-3">{section.label}:</h4>
            <div className="grid grid-cols-2 gap-3">
              {photos.map((url: string, i: number) => (
                <div key={i}>
                  <img src={url} alt={`${section.label} ${i + 1}`} className="w-full h-40 object-cover rounded-lg border" />
                  <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline flex items-center gap-1 mt-1">
                    <Download className="w-3 h-3" /> Download
                  </a>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Notes */}
      {data.notes && (
        <div className="mb-6">
          <Label className="font-semibold text-gray-700">Notes:</Label>
          <div className="mt-1 bg-gray-50 rounded-md p-3 border text-sm">{data.notes}</div>
        </div>
      )}

      {/* Result */}
      <div className={`rounded-lg p-4 mb-6 flex items-center gap-3 ${
        data.result === "pass" ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"
      }`}>
        {data.result === "pass" ? <CheckCircle className="w-6 h-6 text-green-500" /> : <XCircle className="w-6 h-6 text-red-500" />}
        <p className="font-semibold">{data.result === "pass" ? "PASS" : "FAIL"} — {data.passedItems}/{data.totalItems} items working</p>
      </div>

      {/* Rental agreement section */}
      {data.rental ? (
        <RentalAgreementReport rental={data.rental} vehicle={vehicle} odometerKm={data.odometerKm} />
      ) : (
        <Button onClick={onRentalAgreement} className="w-full bg-[#1a5276] hover:bg-[#154360] text-white py-3 text-lg">
          Continue to Rental Agreement
        </Button>
      )}

      {/* Footer */}
      <div className="mt-8 text-center text-sm text-gray-400 border-t pt-4">
        <p>Form submitted on: {new Date(data.inspectedAt).toLocaleString("en-NZ")}</p>
        <p>Vehicle Rental System — GuidedNZ Rentals Ltd</p>
      </div>
    </div>
  );
}

// ─── Rental Agreement Report (read-only, like PDF) ───────────
function RentalAgreementReport({ rental, vehicle, odometerKm }: { rental: any; vehicle: any; odometerKm: number }) {
  return (
    <div>
      {/* RENTAL AGREEMENT DETAILS header */}
      <div className="bg-[#1a5276] text-white rounded-lg px-4 py-3 mb-6 flex items-center gap-2">
        <span className="text-lg">📋</span>
        <h2 className="text-lg font-bold">RENTAL AGREEMENT DETAILS</h2>
      </div>

      {/* Owner/Company */}
      <h3 className="text-lg font-semibold text-[#1a5276] mb-3 border-b pb-1">Owner/Company Information</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="sm:col-span-2"><Label className="font-semibold text-gray-700">Name:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">GuidedNZ Rentals Ltd<span className="ml-3 inline-block bg-[#1a5276] text-white text-xs font-bold px-2 py-0.5 rounded">Transport Service Licence (TSL): 0342026</span></div></div>
        <div><Label className="font-semibold text-gray-700">Phone:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">+64 2770258</div></div>
        <div><Label className="font-semibold text-gray-700">Address:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">3/259 Hawthorn Drive Frankton, Queenstown 9300 New Zealand</div></div>
        <div><Label className="font-semibold text-gray-700">Email:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">hello@guidednz.com</div></div>
      </div>

      {/* Renter */}
      <h3 className="text-lg font-semibold text-[#1a5276] mb-3 border-b pb-1">Renter Information</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div><Label className="font-semibold text-gray-700">Name:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{rental.renterName}</div></div>
        <div><Label className="font-semibold text-gray-700">Phone:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{rental.renterPhone || "N/A"}</div></div>
        <div><Label className="font-semibold text-gray-700">Address:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{rental.renterAddress || "N/A"}</div></div>
        <div><Label className="font-semibold text-gray-700">Email:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{rental.renterEmail || "N/A"}</div></div>
        <div><Label className="font-semibold text-gray-700">Driver's Licence No:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{rental.licenceNumber || "N/A"}</div></div>
        <div><Label className="font-semibold text-gray-700">Issued In:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{rental.licenceIssuedIn || "N/A"}</div></div>
        <div><Label className="font-semibold text-gray-700">Expiry:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{rental.licenceExpiry || "N/A"}</div></div>
      </div>

      {/* Vehicle Details */}
      {vehicle && (
        <>
          <h3 className="text-lg font-semibold text-[#1a5276] mb-3 border-b pb-1">Vehicle Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div><Label className="font-semibold text-gray-700">Make/Model:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{vehicle.make} {vehicle.model}</div></div>
            <div><Label className="font-semibold text-gray-700">Registration:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{vehicle.registration}</div></div>
            <div><Label className="font-semibold text-gray-700">Colour:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{vehicle.colour || "N/A"}</div></div>
            <div><Label className="font-semibold text-gray-700">Odometer:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{odometerKm.toLocaleString()} km</div></div>
          </div>
        </>
      )}

      {/* Rental Period & Charges */}
      <h3 className="text-lg font-semibold text-[#1a5276] mb-3 border-b pb-1">Rental Period & Charges</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div><Label className="font-semibold text-gray-700">Start:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{rental.startDateTime}</div></div>
        <div><Label className="font-semibold text-gray-700">End:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{rental.endDateTime}</div></div>
        <div><Label className="font-semibold text-gray-700">Daily Rate:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">${(rental.dailyRateCents / 100).toFixed(2)}</div></div>
        <div><Label className="font-semibold text-gray-700">Total:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">${(rental.totalCents / 100).toFixed(2)}</div></div>
        <div><Label className="font-semibold text-gray-700">Bond/Security Deposit:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">${(rental.bondCents / 100).toFixed(2)}</div></div>
        <div><Label className="font-semibold text-gray-700">Additional Charges:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">${(rental.additionalChargesCents / 100).toFixed(2)}</div></div>
      </div>

      {/* Road Conditions */}
      <div className="bg-[#e8f8f5] border border-green-200 rounded-lg p-4 mb-4">
        <p className="font-semibold text-gray-700 mb-2">This vehicle fits the following road conditions:</p>
        <div className="bg-white border border-green-300 rounded-md p-2 inline-flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-green-500" />
          <span className="font-medium">{rental.roadCondition === "4wd" ? "4 Wheel Drive" : "2 Wheel Drive"}</span>
        </div>
      </div>

      {/* Insurance */}
      <div className="bg-[#e8f8f5] border border-green-200 rounded-lg p-4 mb-6">
        <p className="font-semibold text-[#1a5276] mb-2">Selected Insurance Option:</p>
        {rental.insuranceOption === "peace_of_mind" ? (
          <div className="bg-white border-2 border-green-400 rounded-lg p-3">
            <p className="font-bold text-green-700 flex items-center gap-2"><CheckCircle className="w-4 h-4" /> Peace Of Mind Insurance @ $32 Per Day - $250 Excess</p>
            <p className="text-sm text-gray-600 mt-1">COMMONLY CHOSEN BY CUSTOMERS - (Collision Damage Waiver, Theft Waiver, Third Party Liability - $250 NZD Excess) It provides you with low excess Vehicle insurance, if you have an accident or the vehicle is damaged, you have only $250 excess liability.</p>
          </div>
        ) : rental.insuranceOption === "reduce_risk" ? (
          <div className="bg-white border-2 border-blue-400 rounded-lg p-3">
            <p className="font-bold text-blue-700 flex items-center gap-2"><CheckCircle className="w-4 h-4" /> Reduce Risk Insurance @ $25.00 Per Day - $750 Excess</p>
            <p className="text-sm text-gray-600 mt-1">COMMONLY CHOSEN BY CUSTOMERS - (Collision Damage Waiver, Theft, Third Party Liability - 750 NZD Excess) It provides you with reduced risk Motor Vehicle insurance, with a $750 excess payable.</p>
          </div>
        ) : (
          <div className="bg-white border border-gray-300 rounded-lg p-3">
            <p className="font-medium text-gray-700">Basic Insurance @ $0.00 Per Day - $3,000 Excess</p>
            <p className="text-sm text-gray-500 mt-1">Standard Motor Vehicle insurance with a $3000 excess payable. If you have an accident or the vehicle is damaged, you will be charged an excess up to $4800.</p>
          </div>
        )}
      </div>

      {/* Licence Photos */}
      {(rental.licencePhotoFront || rental.licencePhotoBack) && (
        <div className="mb-6">
          <h4 className="font-semibold text-[#1a5276] mb-3 border-b pb-1">Driver's Licence Photos</h4>
          <div className="grid grid-cols-2 gap-4">
            {rental.licencePhotoFront && (
              <div>
                <p className="text-sm text-gray-600 mb-1">Front</p>
                <img src={rental.licencePhotoFront} alt="Licence front" className="w-full rounded-lg border object-cover" />
              </div>
            )}
            {rental.licencePhotoBack && (
              <div>
                <p className="text-sm text-gray-600 mb-1">Back</p>
                <img src={rental.licencePhotoBack} alt="Licence back" className="w-full rounded-lg border object-cover" />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Additional Drivers */}
      {rental.additionalDrivers && (() => {
        try {
          const drivers = JSON.parse(rental.additionalDrivers);
          if (!Array.isArray(drivers) || drivers.length === 0) return null;
          return (
            <div className="mb-6">
              <h4 className="font-semibold text-[#1a5276] mb-3 border-b pb-1">Additional Drivers</h4>
              {drivers.map((d: { name?: string; phone?: string; licenceNumber?: string; issuedIn?: string; expiry?: string; licencePhotoFront?: string; licencePhotoBack?: string }, idx: number) => (
                <div key={idx} className="bg-gray-50 border rounded-lg p-3 mb-3">
                  <p className="font-medium text-gray-700 mb-2">Driver {idx + 1}: {d.name}</p>
                  <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                    {d.phone && <div><span className="text-gray-500">Phone:</span> {d.phone}</div>}
                    {d.licenceNumber && <div><span className="text-gray-500">Licence No:</span> {d.licenceNumber}</div>}
                    {d.issuedIn && <div><span className="text-gray-500">Issued In:</span> {d.issuedIn}</div>}
                    {d.expiry && <div><span className="text-gray-500">Expiry:</span> {d.expiry}</div>}
                  </div>
                  {(d.licencePhotoFront || d.licencePhotoBack) && (
                    <div className="grid grid-cols-2 gap-2">
                      {d.licencePhotoFront && <img src={d.licencePhotoFront} alt="Licence front" className="w-full h-24 object-cover rounded border" />}
                      {d.licencePhotoBack && <img src={d.licencePhotoBack} alt="Licence back" className="w-full h-24 object-cover rounded border" />}
                    </div>
                  )}
                </div>
              ))}
            </div>
          );
        } catch { return null; }
      })()}

      {/* Signatures */}
      {(rental.ownerSignature || rental.renterSignature) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 border-2 border-[#2980b9] rounded-lg p-4">
          <div>
            <h4 className="font-semibold text-gray-700 mb-2">Owner/Company Representative</h4>
            <p className="text-sm mb-1">Name: <strong>{rental.ownerSignatureName || "N/A"}</strong></p>
            <p className="text-sm font-semibold mb-1">Digital Signature:</p>
            {rental.ownerSignature ? (
              <img src={rental.ownerSignature} alt="Owner signature" className="border rounded h-24 bg-white" />
            ) : <p className="text-sm text-gray-400">Not signed</p>}
            <p className="text-sm mt-1">Date: {rental.ownerSignatureDate || "N/A"}</p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-700 mb-2">Renter</h4>
            <p className="text-sm mb-1">Name: <strong>{rental.renterSignatureName || "N/A"}</strong></p>
            <p className="text-sm font-semibold mb-1">Digital Signature:</p>
            {rental.renterSignature ? (
              <img src={rental.renterSignature} alt="Renter signature" className="border rounded h-24 bg-white" />
            ) : <p className="text-sm text-gray-400">Not signed</p>}
            <p className="text-sm mt-1">Date: {rental.renterSignatureDate || "N/A"}</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Rental Agreement Form ───────────────────────────────────
function RentalAgreementForm({ inspectionId, onDone }: { inspectionId: number; onDone: () => void }) {
  const { data: inspection } = trpc.fleet.inspections.getById.useQuery({ id: inspectionId });
  const { data: session } = trpc.adminAuth.checkSession.useQuery();
  const createRental = trpc.fleet.rentals.create.useMutation();
  const uploadPhoto = trpc.fleet.inspections.uploadPhoto.useMutation();

  const [renter, setRenter] = useState({
    name: "", phone: "", address: "", email: "",
    licenceNumber: "", licenceIssuedIn: "", licenceExpiry: "",
  });
  const [licencePhotoFront, setLicencePhotoFront] = useState("");
  const [licencePhotoBack, setLicencePhotoBack] = useState("");
  const [uploadingLicence, setUploadingLicence] = useState<"front" | "back" | null>(null);
  const [additionalDrivers, setAdditionalDrivers] = useState<Array<{
    name: string; phone: string; licenceNumber: string;
    licencePhotoFront: string; licencePhotoBack: string;
    issuedIn: string; expiry: string;
  }>>([]);
  const [uploadingDriverLicence, setUploadingDriverLicence] = useState<{ idx: number; side: "front" | "back" } | null>(null);
  const licenceFrontRef = useRef<HTMLInputElement>(null);
  const licenceBackRef = useRef<HTMLInputElement>(null);
  const driverLicenceRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const handleLicenceUpload = async (file: File, side: "front" | "back") => {
    setUploadingLicence(side);
    try {
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve) => {
        reader.onload = () => resolve((reader.result as string).split(",")[1]);
        reader.readAsDataURL(file);
      });
      const result = await uploadPhoto.mutateAsync({
        fileName: `licence-${side}-${file.name}`,
        fileBase64: base64,
        contentType: file.type || "image/jpeg",
      });
      if (side === "front") setLicencePhotoFront(result.url);
      else setLicencePhotoBack(result.url);
      toast.success(`Licence ${side} photo uploaded`);
    } catch {
      toast.error(`Failed to upload licence ${side} photo`);
    } finally {
      setUploadingLicence(null);
    }
  };

  const handleDriverLicenceUpload = async (file: File, driverIdx: number, side: "front" | "back") => {
    setUploadingDriverLicence({ idx: driverIdx, side });
    try {
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve) => {
        reader.onload = () => resolve((reader.result as string).split(",")[1]);
        reader.readAsDataURL(file);
      });
      const result = await uploadPhoto.mutateAsync({
        fileName: `driver-${driverIdx}-licence-${side}-${file.name}`,
        fileBase64: base64,
        contentType: file.type || "image/jpeg",
      });
      setAdditionalDrivers(prev => prev.map((d, i) =>
        i === driverIdx ? { ...d, [side === "front" ? "licencePhotoFront" : "licencePhotoBack"]: result.url } : d
      ));
      toast.success(`Driver licence ${side} photo uploaded`);
    } catch {
      toast.error(`Failed to upload driver licence photo`);
    } finally {
      setUploadingDriverLicence(null);
    }
  };

  const addDriver = () => {
    setAdditionalDrivers(prev => [...prev, {
      name: "", phone: "", licenceNumber: "",
      licencePhotoFront: "", licencePhotoBack: "",
      issuedIn: "", expiry: "",
    }]);
  };

  const updateDriver = (idx: number, field: string, value: string) => {
    setAdditionalDrivers(prev => prev.map((d, i) => i === idx ? { ...d, [field]: value } : d));
  };

  const removeDriver = (idx: number) => {
    setAdditionalDrivers(prev => prev.filter((_, i) => i !== idx));
  };
  const [rental, setRental] = useState({
    startDateTime: "", endDateTime: "",
    dailyRate: "", total: "", bond: "0", additionalCharges: "0",
  });
  const [roadCondition, setRoadCondition] = useState("2wd");
  const [insuranceOption, setInsuranceOption] = useState("basic");
  const [ownerSig, setOwnerSig] = useState("");
  const [renterSig, setRenterSig] = useState("");
  const [ownerSigName, setOwnerSigName] = useState("");
  const [renterSigName, setRenterSigName] = useState("");
  const [showTerms, setShowTerms] = useState(false);
  const [ccEmail, setCcEmail] = useState("");

  useEffect(() => {
    if (session?.authenticated && session.adminName) {
      setOwnerSigName(session.adminName);
    }
  }, [session]);

  const vehicle = inspection?.vehicle;

  const handleSubmit = async () => {
    if (!renter.name.trim()) { toast.error("Renter name is required"); return; }
    if (!rental.startDateTime || !rental.endDateTime) { toast.error("Rental dates are required"); return; }
    if (!rental.dailyRate) { toast.error("Daily rate is required"); return; }

    try {
      await createRental.mutateAsync({
        fleetInspectionId: inspectionId,
        fleetVehicleId: inspection!.fleetVehicleId,
        renterName: renter.name.trim(),
        renterPhone: renter.phone || undefined,
        renterAddress: renter.address || undefined,
        renterEmail: renter.email || undefined,
        licenceNumber: renter.licenceNumber || undefined,
        licenceIssuedIn: renter.licenceIssuedIn || undefined,
        licenceExpiry: renter.licenceExpiry || undefined,
        licencePhotoFront: licencePhotoFront || undefined,
        licencePhotoBack: licencePhotoBack || undefined,
        additionalDrivers: additionalDrivers.length > 0 ? JSON.stringify(additionalDrivers) : undefined,
        startDateTime: rental.startDateTime,
        endDateTime: rental.endDateTime,
        dailyRateCents: Math.round(parseFloat(rental.dailyRate) * 100),
        totalCents: Math.round(parseFloat(rental.total || rental.dailyRate) * 100),
        bondCents: Math.round(parseFloat(rental.bond || "0") * 100),
        additionalChargesCents: Math.round(parseFloat(rental.additionalCharges || "0") * 100),
        roadCondition,
        insuranceOption,
        ownerSignature: ownerSig || undefined,
        ownerSignatureName: ownerSigName || undefined,
        ownerSignatureDate: new Date().toISOString().split("T")[0],
        renterSignature: renterSig || undefined,
        renterSignatureName: renterSigName || undefined,
        renterSignatureDate: new Date().toISOString().split("T")[0],
        ccEmail: ccEmail.trim() || undefined,
      });
      toast.success("Rental agreement saved!");
      onDone();
    } catch {
      toast.error("Failed to save rental agreement");
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* RENTAL AGREEMENT DETAILS header */}
      <div className="bg-[#1a5276] text-white rounded-lg px-4 py-3 mb-6 flex items-center gap-2">
        <span className="text-lg">📋</span>
        <h2 className="text-lg font-bold">RENTAL AGREEMENT DETAILS</h2>
      </div>

      {/* Owner/Company Information (pre-filled) */}
      <h3 className="text-lg font-semibold text-[#1a5276] mb-3 border-b pb-1">Owner/Company Information</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="sm:col-span-2"><Label className="font-semibold text-gray-700">Name:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">GuidedNZ Rentals Ltd<span className="ml-3 inline-block bg-[#1a5276] text-white text-xs font-bold px-2 py-0.5 rounded">Transport Service Licence (TSL): 0342026</span></div></div>
        <div><Label className="font-semibold text-gray-700">Phone:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">+64 2770258</div></div>
        <div><Label className="font-semibold text-gray-700">Address:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">3/259 Hawthorn Drive Frankton, Queenstown 9300 New Zealand</div></div>
        <div><Label className="font-semibold text-gray-700">Email:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">hello@guidednz.com</div></div>
      </div>

      {/* Renter Information */}
      <h3 className="text-lg font-semibold text-[#1a5276] mb-3 border-b pb-1">Renter Information</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div><Label>Name *</Label><Input value={renter.name} onChange={e => setRenter(r => ({ ...r, name: e.target.value }))} /></div>
        <div><Label>Phone</Label><Input value={renter.phone} onChange={e => setRenter(r => ({ ...r, phone: e.target.value }))} /></div>
        <div><Label>Address</Label><Input value={renter.address} onChange={e => setRenter(r => ({ ...r, address: e.target.value }))} /></div>
        <div><Label>Email</Label><Input type="email" value={renter.email} onChange={e => setRenter(r => ({ ...r, email: e.target.value }))} /></div>
        <div>
          <Label>Driver's Licence No</Label>
          <div className="flex gap-2 items-start">
            <Input value={renter.licenceNumber} onChange={e => setRenter(r => ({ ...r, licenceNumber: e.target.value }))} className="flex-1" />
          </div>
        </div>
        <div><Label>Issued In</Label><Input value={renter.licenceIssuedIn} onChange={e => setRenter(r => ({ ...r, licenceIssuedIn: e.target.value }))} placeholder="e.g. NZ" /></div>
        <div><Label>Licence Expiry</Label><Input type="date" value={renter.licenceExpiry} onChange={e => setRenter(r => ({ ...r, licenceExpiry: e.target.value }))} /></div>
      </div>

      {/* Licence Photo Upload */}
      <div className="bg-[#eaf2f8] border border-blue-200 rounded-lg p-4 mb-6">
        <p className="font-semibold text-[#1a5276] mb-3 flex items-center gap-2"><Camera className="w-4 h-4" /> Driver's Licence Photos</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-medium text-gray-700 mb-2 block">Front of Licence</Label>
            {licencePhotoFront ? (
              <div className="relative">
                <img src={licencePhotoFront} alt="Licence front" className="w-full h-36 object-cover rounded-lg border" />
                <button onClick={() => setLicencePhotoFront("")} className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600">&times;</button>
              </div>
            ) : (
              <button
                onClick={() => licenceFrontRef.current?.click()}
                disabled={uploadingLicence === "front"}
                className="w-full h-36 border-2 border-dashed border-blue-300 rounded-lg flex flex-col items-center justify-center gap-2 hover:bg-blue-50 transition-colors"
              >
                {uploadingLicence === "front" ? <Loader2 className="w-6 h-6 animate-spin text-blue-600" /> : <Camera className="w-8 h-8 text-blue-500" />}
                <span className="text-sm text-blue-600 font-medium">{uploadingLicence === "front" ? "Uploading..." : "Take / Upload Photo"}</span>
              </button>
            )}
            <input ref={licenceFrontRef} type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleLicenceUpload(f, "front"); e.target.value = ""; }} />
          </div>
          <div>
            <Label className="text-sm font-medium text-gray-700 mb-2 block">Back of Licence</Label>
            {licencePhotoBack ? (
              <div className="relative">
                <img src={licencePhotoBack} alt="Licence back" className="w-full h-36 object-cover rounded-lg border" />
                <button onClick={() => setLicencePhotoBack("")} className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600">&times;</button>
              </div>
            ) : (
              <button
                onClick={() => licenceBackRef.current?.click()}
                disabled={uploadingLicence === "back"}
                className="w-full h-36 border-2 border-dashed border-blue-300 rounded-lg flex flex-col items-center justify-center gap-2 hover:bg-blue-50 transition-colors"
              >
                {uploadingLicence === "back" ? <Loader2 className="w-6 h-6 animate-spin text-blue-600" /> : <Camera className="w-8 h-8 text-blue-500" />}
                <span className="text-sm text-blue-600 font-medium">{uploadingLicence === "back" ? "Uploading..." : "Take / Upload Photo"}</span>
              </button>
            )}
            <input ref={licenceBackRef} type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleLicenceUpload(f, "back"); e.target.value = ""; }} />
          </div>
        </div>
      </div>

      {/* Additional Drivers */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-[#1a5276] mb-3 border-b pb-1">Additional Drivers</h3>
        {additionalDrivers.length === 0 && (
          <p className="text-sm text-gray-500 mb-3">No additional drivers added yet.</p>
        )}
        {additionalDrivers.map((driver, idx) => (
          <div key={idx} className="bg-gray-50 border rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-gray-700">Additional Driver {idx + 1}</h4>
              <Button variant="outline" size="sm" onClick={() => removeDriver(idx)} className="text-red-600 border-red-200 hover:bg-red-50">
                <Trash2 className="w-3 h-3 mr-1" /> Remove
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div><Label className="text-sm">Name</Label><Input value={driver.name} onChange={e => updateDriver(idx, "name", e.target.value)} placeholder="Full name" /></div>
              <div><Label className="text-sm">Phone</Label><Input value={driver.phone} onChange={e => updateDriver(idx, "phone", e.target.value)} /></div>
              <div><Label className="text-sm">Driver's Licence No</Label><Input value={driver.licenceNumber} onChange={e => updateDriver(idx, "licenceNumber", e.target.value)} /></div>
              <div><Label className="text-sm">Issued In</Label><Input value={driver.issuedIn} onChange={e => updateDriver(idx, "issuedIn", e.target.value)} placeholder="e.g. NZ" /></div>
              <div><Label className="text-sm">Licence Expiry</Label><Input type="date" value={driver.expiry} onChange={e => updateDriver(idx, "expiry", e.target.value)} /></div>
            </div>
            {/* Driver licence photos */}
            <div className="grid grid-cols-2 gap-3 mt-3">
              <div>
                <Label className="text-xs text-gray-600 mb-1 block">Licence Front</Label>
                {driver.licencePhotoFront ? (
                  <div className="relative">
                    <img src={driver.licencePhotoFront} alt="Licence front" className="w-full h-24 object-cover rounded border" />
                    <button onClick={() => updateDriver(idx, "licencePhotoFront", "")} className="absolute top-0.5 right-0.5 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">&times;</button>
                  </div>
                ) : (
                  <button
                    onClick={() => driverLicenceRefs.current[`${idx}-front`]?.click()}
                    disabled={uploadingDriverLicence?.idx === idx && uploadingDriverLicence?.side === "front"}
                    className="w-full h-24 border-2 border-dashed border-gray-300 rounded flex flex-col items-center justify-center gap-1 hover:bg-gray-100 transition-colors"
                  >
                    {uploadingDriverLicence?.idx === idx && uploadingDriverLicence?.side === "front" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-5 h-5 text-gray-400" />}
                    <span className="text-xs text-gray-500">Front</span>
                  </button>
                )}
                <input ref={el => { driverLicenceRefs.current[`${idx}-front`] = el; }} type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleDriverLicenceUpload(f, idx, "front"); e.target.value = ""; }} />
              </div>
              <div>
                <Label className="text-xs text-gray-600 mb-1 block">Licence Back</Label>
                {driver.licencePhotoBack ? (
                  <div className="relative">
                    <img src={driver.licencePhotoBack} alt="Licence back" className="w-full h-24 object-cover rounded border" />
                    <button onClick={() => updateDriver(idx, "licencePhotoBack", "")} className="absolute top-0.5 right-0.5 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">&times;</button>
                  </div>
                ) : (
                  <button
                    onClick={() => driverLicenceRefs.current[`${idx}-back`]?.click()}
                    disabled={uploadingDriverLicence?.idx === idx && uploadingDriverLicence?.side === "back"}
                    className="w-full h-24 border-2 border-dashed border-gray-300 rounded flex flex-col items-center justify-center gap-1 hover:bg-gray-100 transition-colors"
                  >
                    {uploadingDriverLicence?.idx === idx && uploadingDriverLicence?.side === "back" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-5 h-5 text-gray-400" />}
                    <span className="text-xs text-gray-500">Back</span>
                  </button>
                )}
                <input ref={el => { driverLicenceRefs.current[`${idx}-back`] = el; }} type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleDriverLicenceUpload(f, idx, "back"); e.target.value = ""; }} />
              </div>
            </div>
          </div>
        ))}
        <Button variant="outline" onClick={addDriver} className="border-[#1a5276] text-[#1a5276] hover:bg-[#eaf2f8]">
          <Plus className="w-4 h-4 mr-1" /> Add Another Driver
        </Button>
      </div>

      {/* Vehicle Details (auto-filled) */}
      {vehicle && (
        <>
          <h3 className="text-lg font-semibold text-[#1a5276] mb-3 border-b pb-1">Vehicle Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div><Label className="font-semibold text-gray-700">Make/Model:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{vehicle.make} {vehicle.model}</div></div>
            <div><Label className="font-semibold text-gray-700">Registration:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{vehicle.registration}</div></div>
            <div><Label className="font-semibold text-gray-700">Colour:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{vehicle.colour || "N/A"}</div></div>
            <div><Label className="font-semibold text-gray-700">Odometer:</Label><div className="mt-1 bg-gray-50 rounded-md p-2 border text-sm">{inspection?.odometerKm?.toLocaleString()} km</div></div>
          </div>
        </>
      )}

      {/* Rental Period & Charges */}
      <h3 className="text-lg font-semibold text-[#1a5276] mb-3 border-b pb-1">Rental Period & Charges</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div><Label>Start Date/Time *</Label><Input type="datetime-local" value={rental.startDateTime} onChange={e => setRental(r => ({ ...r, startDateTime: e.target.value }))} /></div>
        <div><Label>End Date/Time *</Label><Input type="datetime-local" value={rental.endDateTime} onChange={e => setRental(r => ({ ...r, endDateTime: e.target.value }))} /></div>
        <div><Label>Daily Rate ($) *</Label><Input type="number" step="0.01" value={rental.dailyRate} onChange={e => setRental(r => ({ ...r, dailyRate: e.target.value }))} placeholder="e.g. 135.00" /></div>
        <div><Label>Total ($)</Label><Input type="number" step="0.01" value={rental.total} onChange={e => setRental(r => ({ ...r, total: e.target.value }))} placeholder="e.g. 135.00" /></div>
        <div><Label>Bond/Security Deposit ($)</Label><Input type="number" step="0.01" value={rental.bond} onChange={e => setRental(r => ({ ...r, bond: e.target.value }))} /></div>
        <div><Label>Additional Charges ($)</Label><Input type="number" step="0.01" value={rental.additionalCharges} onChange={e => setRental(r => ({ ...r, additionalCharges: e.target.value }))} /></div>
      </div>

      {/* Road Conditions */}
      <div className="bg-[#e8f8f5] border border-green-200 rounded-lg p-4 mb-4">
        <p className="font-semibold text-gray-700 mb-3">Road Conditions:</p>
        <div className="flex gap-4">
          {[{ val: "2wd", label: "2 Wheel Drive" }, { val: "4wd", label: "4 Wheel Drive" }].map(opt => (
            <label key={opt.val} className={`flex items-center gap-2 cursor-pointer px-4 py-2 rounded-lg border-2 transition-colors ${
              roadCondition === opt.val ? "border-green-500 bg-white" : "border-gray-200 bg-white/50"
            }`}>
              <input type="radio" name="roadCondition" value={opt.val} checked={roadCondition === opt.val} onChange={() => setRoadCondition(opt.val)} className="accent-green-500" />
              <span className="font-medium text-sm">{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Insurance Options */}
      <div className="bg-[#e8f8f5] border border-green-200 rounded-lg p-4 mb-6">
        <p className="font-semibold text-[#1a5276] mb-3">Why pay full excess for Insurance, please choose your options below:</p>
        <div className="space-y-3">
          <label className={`flex items-start gap-3 cursor-pointer p-3 rounded-lg border-2 transition-colors ${
            insuranceOption === "basic" ? "border-gray-400 bg-white" : "border-gray-200 bg-white/50"
          }`}>
            <input type="radio" name="insurance" value="basic" checked={insuranceOption === "basic"} onChange={() => setInsuranceOption("basic")} className="mt-1 accent-gray-500" />
            <div>
              <p className="font-medium text-gray-700">Basic Insurance @ $0.00 Per Day - $3,000 Excess</p>
              <p className="text-xs text-gray-500 mt-1">DEFINITELY NOT CHOSEN BY CUSTOMERS - It provides you with Standard Motor Vehicle insurance, with a $3000 excess payable. If you have an accident or the vehicle is damaged, you will be charged an excess up to $4800.</p>
            </div>
          </label>
          <label className={`flex items-start gap-3 cursor-pointer p-3 rounded-lg border-2 transition-colors ${
            insuranceOption === "peace_of_mind" ? "border-green-500 bg-white" : "border-gray-200 bg-white/50"
          }`}>
            <input type="radio" name="insurance" value="peace_of_mind" checked={insuranceOption === "peace_of_mind"} onChange={() => setInsuranceOption("peace_of_mind")} className="mt-1 accent-green-500" />
            <div>
              <p className="font-bold text-green-700">Peace Of Mind Insurance @ $32 Per Day - $250 Excess</p>
              <p className="text-xs text-gray-600 mt-1">COMMONLY CHOSEN BY CUSTOMERS - (Collision Damage Waiver, Theft Waiver, Third Party Liability - $250 NZD Excess) It provides you with low excess Vehicle insurance, if you have an accident or the vehicle is damaged, you have only $250 excess liability. We strongly recommend customers take our low excess insurance option.</p>
            </div>
          </label>
          <label className={`flex items-start gap-3 cursor-pointer p-3 rounded-lg border-2 transition-colors ${
            insuranceOption === "reduce_risk" ? "border-blue-500 bg-white" : "border-gray-200 bg-white/50"
          }`}>
            <input type="radio" name="insurance" value="reduce_risk" checked={insuranceOption === "reduce_risk"} onChange={() => setInsuranceOption("reduce_risk")} className="mt-1 accent-blue-500" />
            <div>
              <p className="font-bold text-blue-700">Reduce Risk Insurance @ $25.00 Per Day - $750 Excess</p>
              <p className="text-xs text-gray-600 mt-1">COMMONLY CHOSEN BY CUSTOMERS - (Collision Damage Waiver, Theft, Third Party Liability - 750 NZD Excess) It provides you with reduced risk Motor Vehicle insurance, with a $750 excess payable. If you have an accident or the vehicle is damaged, you may be charged an excess up to $750.</p>
            </div>
          </label>
        </div>
      </div>

      {/* Terms & Conditions */}
      <div className="border rounded-lg mb-6">
        <button onClick={() => setShowTerms(!showTerms)} className="w-full p-4 flex items-center justify-between text-left">
          <h3 className="text-lg font-semibold text-gray-900">Terms & Conditions</h3>
          <span className="text-sm text-blue-600">{showTerms ? "Hide" : "Show"}</span>
        </button>
        {showTerms && (
          <div className="px-4 pb-4 text-sm text-gray-700 space-y-4">
            <div>
              <h4 className="font-bold">Payment & Bond</h4>
              <p>Payment is due in full before or at the commencement of hire. The $400 bond will be refunded within 14 days of return, provided no damage, loss, or breach of agreement occurs.</p>
            </div>
            <div>
              <h4 className="font-bold">Renter's Obligations</h4>
              <p>The Renter agrees to: Drive only the listed vehicle, use only on proper roads, return with same fuel level, report accidents, and pay fines/tolls.</p>
            </div>
            <div>
              <h4 className="font-bold">Prohibited Uses</h4>
              <p>The Renter must not: use for illegal purposes, racing, or off-road; carry passengers for hire; drive under influence; exceed speed limits; overload vehicle.</p>
            </div>
            <div>
              <h4 className="font-bold">Loss of Personal Belongings</h4>
              <p>Guests are responsible for the care, security, and protection of their own personal belongings at all times during tours, transfers, or vehicle rentals. Guided NZ staff will not accept responsibility for items left unattended in vehicles, accommodation, or activity locations.</p>
            </div>
            <div>
              <h4 className="font-bold">Insurance</h4>
              <p>The vehicle is insured subject to an excess of $4800. Renter liable for excess. Insurance excludes reckless driving, unauthorised drivers, and damage to tyres/windscreens unless from accident.</p>
            </div>
            <div>
              <h4 className="font-bold">Condition & Return</h4>
              <p>Vehicle must be returned in same condition. Cleaning fees may apply. Late returns incur $30 per hour or normal daily fee will apply per day.</p>
            </div>
            <div>
              <h4 className="font-bold">Termination</h4>
              <p>Owner may terminate and repossess if renter breaches agreement or vehicle used unlawfully.</p>
            </div>
            <div>
              <h4 className="font-bold">Governing Law</h4>
              <p>This Agreement is governed by the laws of New Zealand.</p>
            </div>
            <div>
              <h4 className="font-bold">Fines and Toll Road Fees Policy</h4>
              <ol className="list-decimal list-inside space-y-2 ml-2">
                <li><strong>Driver Responsibility:</strong> The renter is fully responsible for all fines, penalties, and toll charges incurred during the rental period. This includes, but is not limited to: speeding fines, parking infringements, red-light camera violations, and unpaid toll road charges.</li>
                <li><strong>Notification and Payment:</strong> If Guided NZ receives notification of a fine or toll charge, the renter authorizes Guided NZ to provide the renter's details to the relevant authority, and/or pay the fine or toll on the renter's behalf and recover the amount from the renter.</li>
                <li><strong>Administration Fee:</strong> An administration fee of NZD $25 per fine/toll notice will apply to cover processing costs.</li>
                <li><strong>Toll Roads:</strong> If the renter uses a toll road, they are responsible for paying the toll directly.</li>
                <li><strong>Outstanding Charges:</strong> Any unpaid fines or toll charges that arise after the rental period may still be charged to the renter's nominated payment method.</li>
              </ol>
            </div>
          </div>
        )}
      </div>

      {/* Digital Signatures */}
      <div className="border-2 border-[#2980b9] rounded-lg p-4 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-gray-700 mb-3">Owner/Company Representative</h4>
            <div className="mb-2"><Label>Name:</Label><Input value={ownerSigName} onChange={e => setOwnerSigName(e.target.value)} /></div>
            <SignaturePad label="Digital Signature:" onSave={setOwnerSig} />
            <p className="text-sm text-gray-500 mt-2">Date: {new Date().toISOString().split("T")[0]}</p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-700 mb-3">Renter</h4>
            <div className="mb-2"><Label>Name:</Label><Input value={renterSigName} onChange={e => setRenterSigName(e.target.value)} /></div>
            <SignaturePad label="Digital Signature:" onSave={setRenterSig} />
            <p className="text-sm text-gray-500 mt-2">Date: {new Date().toISOString().split("T")[0]}</p>
          </div>
        </div>
      </div>

      {/* Email Address to Send Copy of Forms */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <h3 className="text-md font-semibold text-[#1a5276] mb-2 flex items-center gap-2">
          <Mail className="w-4 h-4" /> Email Address to Send Copy of Forms
        </h3>
        <p className="text-sm text-gray-600 mb-3">
          A copy of the rental agreement and inspection report will be emailed to the renter's email address above.
          Optionally enter an additional email below to send a copy.
        </p>
        <Input
          type="email"
          placeholder="Additional email address (optional)"
          value={ccEmail}
          onChange={e => setCcEmail(e.target.value)}
        />
      </div>

      {/* Submit */}
      <Button
        onClick={handleSubmit}
        disabled={createRental.isPending}
        className="w-full bg-[#1a5276] hover:bg-[#154360] text-white py-3 text-lg"
      >
        {createRental.isPending && <Loader2 className="w-5 h-5 mr-2 animate-spin" />}
        Submit Rental Agreement
      </Button>
    </div>
  );
}

// ─── Delete Vehicle Dialog ───────────────────────────────────
function DeleteVehicleDialog({ vehicleId, onClose, onDeleted }: { vehicleId: number | null; onClose: () => void; onDeleted: () => void }) {
  const deleteMut = trpc.fleet.vehicles.delete.useMutation({
    onSuccess: () => { toast.success("Vehicle deleted"); onDeleted(); },
    onError: () => toast.error("Failed to delete vehicle"),
  });

  return (
    <AlertDialog open={!!vehicleId} onOpenChange={() => onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Vehicle</AlertDialogTitle>
          <AlertDialogDescription>Are you sure you want to delete this vehicle? This action cannot be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={() => vehicleId && deleteMut.mutate({ id: vehicleId })} className="bg-red-600 hover:bg-red-700">
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
