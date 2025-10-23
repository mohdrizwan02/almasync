"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  UserCheck,
  Users,
  GraduationCap,
  Mail,
  Calendar,
  MapPin,
  Phone,
  Loader2,
  CheckCircle,
  XCircle,
  Search,
  Filter,
  Download,
  RefreshCw,
  Building,
  Award,
} from "lucide-react";

export default function AdminAlumniDirectory() {
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [selectedAlumni, setSelectedAlumni] = useState([]);
  const [statistics, setStatistics] = useState({});
  const [filters, setFilters] = useState({});
  const [appliedFilters, setAppliedFilters] = useState({});
  const [pagination, setPagination] = useState({});

  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGraduationYear, setSelectedGraduationYear] =
    useState("all-years");
  const [selectedDepartment, setSelectedDepartment] =
    useState("all-departments");
  const [selectedBranch, setSelectedBranch] = useState("all-branches");
  const [selectedGender, setSelectedGender] = useState("all-genders");
  const [selectedLocation, setSelectedLocation] = useState("all-locations");
  const [selectedVerificationStatus, setSelectedVerificationStatus] =
    useState("all");
  const [selectedCompany, setSelectedCompany] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch alumni data
  const fetchAlumni = useCallback(async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams();

      // Add filters to params
      if (searchQuery) params.append("search", searchQuery);
      if (selectedGraduationYear && selectedGraduationYear !== "all-years")
        params.append("graduationYear", selectedGraduationYear);
      if (selectedDepartment && selectedDepartment !== "all-departments")
        params.append("department", selectedDepartment);
      if (selectedBranch && selectedBranch !== "all-branches")
        params.append("branch", selectedBranch);
      if (selectedGender && selectedGender !== "all-genders")
        params.append("gender", selectedGender);
      if (selectedLocation && selectedLocation !== "all-locations")
        params.append("location", selectedLocation);
      if (selectedVerificationStatus !== "all")
        params.append("verificationStatus", selectedVerificationStatus);
      if (selectedCompany) params.append("currentCompany", selectedCompany);
      if (sortBy) params.append("sortBy", sortBy);
      if (sortOrder) params.append("sortOrder", sortOrder);
      params.append("page", currentPage.toString());
      params.append("limit", "20");

      const response = await fetch(`/api/admin/alumni?${params.toString()}`);

      if (!response.ok) {
        throw new Error("Failed to fetch alumni data");
      }

      const data = await response.json();

      console.log(data);

      if (data.success) {
        setAlumni(data.data.alumni);
        setStatistics(data.data.statistics);
        setFilters(data.data.filters);
        setAppliedFilters(data.data.appliedFilters);
        setPagination(data.data.pagination);
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      console.error("Error fetching alumni:", error);
      toast.error("Failed to load alumni directory");
    } finally {
      setLoading(false);
    }
  }, [
    searchQuery,
    selectedGraduationYear,
    selectedDepartment,
    selectedBranch,
    selectedGender,
    selectedLocation,
    selectedVerificationStatus,
    selectedCompany,
    sortBy,
    sortOrder,
    currentPage,
  ]);

  // Verify single alumni
  const verifyAlumni = async (alumniId, isVerified, alumniName) => {
    try {
      setUpdating(true);

      const response = await fetch("/api/admin/alumni", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ alumniId, isVerified }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast.success(
          `${alumniName} ${isVerified ? "verified" : "unverified"} successfully!`
        );

        // Update the alumni in the current list
        setAlumni((prev) =>
          prev.map((alumni) =>
            alumni._id === alumniId ? { ...alumni, isVerified } : alumni
          )
        );

        // Update statistics
        setStatistics((prev) => ({
          ...prev,
          verifiedAlumni: isVerified
            ? prev.verifiedAlumni + 1
            : prev.verifiedAlumni - 1,
        }));

        // Remove from selection if exists
        setSelectedAlumni((prev) => prev.filter((id) => id !== alumniId));
      } else {
        throw new Error(data.message || "Verification failed");
      }
    } catch (error) {
      console.error("Error verifying alumni:", error);
      toast.error(
        `Failed to ${isVerified ? "verify" : "unverify"} ${alumniName}: ${error.message}`
      );
    } finally {
      setUpdating(false);
    }
  };

  // Verify multiple alumni (bulk)
  const verifyBulkAlumni = async (isVerified) => {
    if (selectedAlumni.length === 0) {
      toast.error("Please select alumni to verify");
      return;
    }

    try {
      setUpdating(true);

      const response = await fetch("/api/admin/alumni", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ alumniIds: selectedAlumni, isVerified }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast.success(
          `${selectedAlumni.length} alumni ${isVerified ? "verified" : "unverified"} successfully!`
        );

        // Update alumni in the current list
        setAlumni((prev) =>
          prev.map((alumni) =>
            selectedAlumni.includes(alumni._id)
              ? { ...alumni, isVerified }
              : alumni
          )
        );

        // Update statistics
        const count = selectedAlumni.length;
        setStatistics((prev) => ({
          ...prev,
          verifiedAlumni: isVerified
            ? prev.verifiedAlumni + count
            : prev.verifiedAlumni - count,
        }));

        // Clear selection
        setSelectedAlumni([]);
      } else {
        throw new Error(data.message || "Bulk verification failed");
      }
    } catch (error) {
      console.error("Error verifying alumni:", error);
      toast.error(
        `Failed to ${isVerified ? "verify" : "unverify"} alumni: ${error.message}`
      );
    } finally {
      setUpdating(false);
    }
  };

  // Toggle alumni selection
  const toggleAlumniSelection = (alumniId) => {
    setSelectedAlumni((prev) =>
      prev.includes(alumniId)
        ? prev.filter((id) => id !== alumniId)
        : [...prev, alumniId]
    );
  };

  // Select all alumni
  const selectAllAlumni = () => {
    const allIds = alumni.map((alumni) => alumni._id);
    setSelectedAlumni(selectedAlumni.length === allIds.length ? [] : allIds);
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery("");
    setSelectedGraduationYear("all-years");
    setSelectedDepartment("all-departments");
    setSelectedBranch("all-branches");
    setSelectedGender("all-genders");
    setSelectedLocation("all-locations");
    setSelectedVerificationStatus("all");
    setSelectedCompany("");
    setSortBy("createdAt");
    setSortOrder("desc");
    setCurrentPage(1);
  };

  useEffect(() => {
    fetchAlumni();
  }, [fetchAlumni]);

  const AlumniCard = ({ alumni, isSelected, onToggle, onVerify }) => (
    <Card className="mb-4 transition-all hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <Checkbox
              checked={isSelected}
              onCheckedChange={() => onToggle(alumni._id)}
              className="mt-1"
            />
            <div>
              <CardTitle className="text-lg">
                {alumni.firstName} {alumni.lastName}
              </CardTitle>
              <CardDescription className="flex items-center space-x-2">
                <Mail className="h-4 w-4" />
                <span>{alumni.email}</span>
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant={alumni.isVerified ? "default" : "secondary"}>
              {alumni.isVerified ? (
                <>
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Verified
                </>
              ) : (
                <>
                  <XCircle className="h-3 w-3 mr-1" />
                  Unverified
                </>
              )}
            </Badge>
            <Badge variant="outline">
              <GraduationCap className="h-3 w-3 mr-1" />
              Alumni
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground mb-4">
          {alumni.rollNumber && (
            <div className="flex items-center space-x-2">
              <span className="font-medium">Roll Number:</span>
              <span>{alumni.rollNumber}</span>
            </div>
          )}
          {alumni.branch && (
            <div className="flex items-center space-x-2">
              <span className="font-medium">Branch:</span>
              <span>{alumni.branch}</span>
            </div>
          )}
          {alumni.graduationYear && (
            <div className="flex items-center space-x-2">
              <span className="font-medium">Graduation:</span>
              <span>{alumni.graduationYear}</span>
            </div>
          )}
          {alumni.currentCompany && (
            <div className="flex items-center space-x-2">
              <Building className="h-4 w-4" />
              <span>{alumni.currentCompany}</span>
            </div>
          )}
          {alumni.phone && (
            <div className="flex items-center space-x-2">
              <Phone className="h-4 w-4" />
              <span>{alumni.phone}</span>
            </div>
          )}
          {alumni.location && (
            <div className="flex items-center space-x-2">
              <MapPin className="h-4 w-4" />
              <span>{alumni.location}</span>
            </div>
          )}
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>
              Registered: {new Date(alumni.createdAt).toLocaleDateString()}
            </span>
          </div>
          <div className="flex space-x-2">
            {!alumni.isVerified && (
              <Button
                size="sm"
                onClick={() =>
                  onVerify(
                    alumni._id,
                    true,
                    `${alumni.firstName} ${alumni.lastName}`
                  )
                }
                disabled={updating}
                className="bg-green-600 hover:bg-green-700"
              >
                {updating ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <CheckCircle className="h-4 w-4 mr-2" />
                )}
                Verify
              </Button>
            )}
            {alumni.isVerified && (
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  onVerify(
                    alumni._id,
                    false,
                    `${alumni.firstName} ${alumni.lastName}`
                  )
                }
                disabled={updating}
              >
                {updating ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <XCircle className="h-4 w-4 mr-2" />
                )}
                Unverify
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading alumni directory...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Alumni Directory</h1>
        <p className="text-muted-foreground">
          Manage and Verify alumni profiles
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Users className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">
                  {statistics.totalAlumni || 0}
                </p>
                <p className="text-muted-foreground">Total Alumni</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">
                  {statistics.verifiedAlumni || 0}
                </p>
                <p className="text-muted-foreground">Verified</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <UserCheck className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">
                  {statistics.completeProfiles || 0}
                </p>
                <p className="text-muted-foreground">Complete Profiles</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="h-5 w-5" />
            <span>Filters & Search</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-4">
            {/* Search */}
            <div>
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search alumni..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Verification Status */}
            <div>
              <Label htmlFor="verification">Verification Status</Label>
              <Select
                value={selectedVerificationStatus}
                onValueChange={setSelectedVerificationStatus}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="unverified">Unverified</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Graduation Year */}
            <div>
              <Label htmlFor="graduation-year">Graduation Year</Label>
              <Select
                value={selectedGraduationYear}
                onValueChange={setSelectedGraduationYear}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Years" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-years">All Years</SelectItem>
                  {filters.graduationYears?.map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Department */}
            <div>
              <Label htmlFor="department">Department</Label>
              <Select
                value={selectedDepartment}
                onValueChange={setSelectedDepartment}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Departments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-departments">
                    All Departments
                  </SelectItem>
                  {filters.departments?.map((dept) => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Branch */}
            <div>
              <Label htmlFor="branch">Branch</Label>
              <Select value={selectedBranch} onValueChange={setSelectedBranch}>
                <SelectTrigger>
                  <SelectValue placeholder="All Branches" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-branches">All Branches</SelectItem>
                  {filters.branches?.map((branch) => (
                    <SelectItem key={branch} value={branch}>
                      {branch}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Gender */}
            <div>
              <Label htmlFor="gender">Gender</Label>
              <Select value={selectedGender} onValueChange={setSelectedGender}>
                <SelectTrigger>
                  <SelectValue placeholder="All Genders" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-genders">All Genders</SelectItem>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Location */}
            <div>
              <Label htmlFor="location">Location</Label>
              <Select
                value={selectedLocation}
                onValueChange={setSelectedLocation}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Locations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-locations">All Locations</SelectItem>
                  {filters.locations?.map((location) => (
                    <SelectItem key={location} value={location}>
                      {location}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Sort */}
            <div>
              <Label htmlFor="sort">Sort By</Label>
              <Select
                value={`${sortBy}-${sortOrder}`}
                onValueChange={(value) => {
                  const [newSortBy, newSortOrder] = value.split("-");
                  setSortBy(newSortBy);
                  setSortOrder(newSortOrder);
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="createdAt-desc">Newest First</SelectItem>
                  <SelectItem value="createdAt-asc">Oldest First</SelectItem>
                  <SelectItem value="name-asc">Name A-Z</SelectItem>
                  <SelectItem value="name-desc">Name Z-A</SelectItem>
                  <SelectItem value="graduationYear-desc">
                    Latest Graduation
                  </SelectItem>
                  <SelectItem value="graduationYear-asc">
                    Earliest Graduation
                  </SelectItem>
                  <SelectItem value="verificationStatus-desc">
                    Verified First
                  </SelectItem>
                  <SelectItem value="verificationStatus-asc">
                    Unverified First
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex space-x-2">
            <Button onClick={fetchAlumni} disabled={loading}>
              <Search className="h-4 w-4 mr-2" />
              Apply Filters
            </Button>
            <Button variant="outline" onClick={clearFilters}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedAlumni.length > 0 && (
        <div className="flex items-center justify-between bg-muted p-4 rounded-lg mb-6">
          <div className="flex items-center space-x-4">
            <Checkbox
              checked={
                selectedAlumni.length === alumni.length && alumni.length > 0
              }
              onCheckedChange={selectAllAlumni}
            />
            <span className="text-sm font-medium">
              {selectedAlumni.length} of {alumni.length} selected
            </span>
          </div>
          <div className="flex space-x-2">
            <Button
              onClick={() => verifyBulkAlumni(true)}
              disabled={updating}
              className="bg-green-600 hover:bg-green-700"
            >
              {updating ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <CheckCircle className="h-4 w-4 mr-2" />
              )}
              Verify Selected ({selectedAlumni.length})
            </Button>
            <Button
              variant="outline"
              onClick={() => verifyBulkAlumni(false)}
              disabled={updating}
            >
              {updating ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <XCircle className="h-4 w-4 mr-2" />
              )}
              Unverify Selected
            </Button>
          </div>
        </div>
      )}

      {/* Alumni List */}
      {alumni.length > 0 ? (
        <>
          {alumni.map((alumniItem) => (
            <AlumniCard
              key={alumniItem._id}
              alumni={alumniItem}
              isSelected={selectedAlumni.includes(alumniItem._id)}
              onToggle={toggleAlumniSelection}
              onVerify={verifyAlumni}
            />
          ))}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <div className="text-sm text-muted-foreground">
                Showing {pagination.from} to {pagination.to} of{" "}
                {pagination.totalCount} alumni
              </div>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={!pagination.hasPrevPage}
                >
                  Previous
                </Button>
                <span className="py-2 px-3 text-sm">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                  disabled={!pagination.hasNextPage}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No alumni found</h3>
            <p className="text-muted-foreground">
              No alumni match your current filters. Try adjusting your search
              criteria.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
