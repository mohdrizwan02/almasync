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
  User,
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
  BookOpen,
  Award,
  GraduationCap,
} from "lucide-react";

export default function AdminStudentDirectory() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [statistics, setStatistics] = useState({});
  const [filters, setFilters] = useState({});
  const [appliedFilters, setAppliedFilters] = useState({});
  const [pagination, setPagination] = useState({});

  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAdmissionYear, setSelectedAdmissionYear] = useState(
    "all-admission-years"
  );
  const [selectedCurrentYear, setSelectedCurrentYear] =
    useState("all-current-years");
  const [selectedDepartment, setSelectedDepartment] =
    useState("all-departments");
  const [selectedBranch, setSelectedBranch] = useState("all-branches");
  const [selectedGender, setSelectedGender] = useState("all-genders");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [selectedVerificationStatus, setSelectedVerificationStatus] =
    useState("all");
  const [selectedBatch, setSelectedBatch] = useState("all-batches");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch students data
  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams();

      // Add filters to params
      if (searchQuery) params.append("search", searchQuery);
      if (
        selectedAdmissionYear &&
        selectedAdmissionYear !== "all-admission-years"
      )
        params.append("admissionYear", selectedAdmissionYear);
      if (selectedCurrentYear && selectedCurrentYear !== "all-current-years")
        params.append("currentYear", selectedCurrentYear);
      if (selectedDepartment && selectedDepartment !== "all-departments")
        params.append("department", selectedDepartment);
      if (selectedBranch && selectedBranch !== "all-branches")
        params.append("branch", selectedBranch);
      if (selectedGender && selectedGender !== "all-genders")
        params.append("gender", selectedGender);
      if (selectedLocation) params.append("location", selectedLocation);
      if (selectedVerificationStatus !== "all")
        params.append("verificationStatus", selectedVerificationStatus);
      if (selectedBatch && selectedBatch !== "all-batches")
        params.append("batch", selectedBatch);
      if (sortBy) params.append("sortBy", sortBy);
      if (sortOrder) params.append("sortOrder", sortOrder);
      params.append("page", currentPage.toString());
      params.append("limit", "20");

      const response = await fetch(`/api/admin/students?${params.toString()}`);

      if (!response.ok) {
        throw new Error("Failed to fetch students data");
      }

      const data = await response.json();

      if (data.success) {
        setStudents(data.data.students);
        setStatistics(data.data.statistics);
        setFilters(data.data.filters);
        setAppliedFilters(data.data.appliedFilters);
        setPagination(data.data.pagination);
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      console.error("Error fetching students:", error);
      toast.error("Failed to load student directory");
    } finally {
      setLoading(false);
    }
  }, [
    searchQuery,
    selectedAdmissionYear,
    selectedCurrentYear,
    selectedDepartment,
    selectedBranch,
    selectedGender,
    selectedLocation,
    selectedVerificationStatus,
    selectedBatch,
    sortBy,
    sortOrder,
    currentPage,
  ]);

  // Verify single student
  const verifyStudent = async (studentId, isVerified, studentName) => {
    try {
      setUpdating(true);

      const response = await fetch("/api/admin/students", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ studentId, isVerified }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast.success(
          `${studentName} ${isVerified ? "verified" : "unverified"} successfully!`
        );

        // Update the student in the current list
        setStudents((prev) =>
          prev.map((student) =>
            student._id === studentId ? { ...student, isVerified } : student
          )
        );

        // Update statistics
        setStatistics((prev) => ({
          ...prev,
          verifiedStudents: isVerified
            ? prev.verifiedStudents + 1
            : prev.verifiedStudents - 1,
        }));

        // Remove from selection if exists
        setSelectedStudents((prev) => prev.filter((id) => id !== studentId));
      } else {
        throw new Error(data.message || "Verification failed");
      }
    } catch (error) {
      console.error("Error verifying student:", error);
      toast.error(
        `Failed to ${isVerified ? "verify" : "unverify"} ${studentName}: ${error.message}`
      );
    } finally {
      setUpdating(false);
    }
  };

  // Verify multiple students (bulk)
  const verifyBulkStudents = async (isVerified) => {
    if (selectedStudents.length === 0) {
      toast.error("Please select students to verify");
      return;
    }

    try {
      setUpdating(true);

      const response = await fetch("/api/admin/students", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ studentIds: selectedStudents, isVerified }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        toast.success(
          `${selectedStudents.length} students ${isVerified ? "verified" : "unverified"} successfully!`
        );

        // Update students in the current list
        setStudents((prev) =>
          prev.map((student) =>
            selectedStudents.includes(student._id)
              ? { ...student, isVerified }
              : student
          )
        );

        // Update statistics
        const count = selectedStudents.length;
        setStatistics((prev) => ({
          ...prev,
          verifiedStudents: isVerified
            ? prev.verifiedStudents + count
            : prev.verifiedStudents - count,
        }));

        // Clear selection
        setSelectedStudents([]);
      } else {
        throw new Error(data.message || "Bulk verification failed");
      }
    } catch (error) {
      console.error("Error verifying students:", error);
      toast.error(
        `Failed to ${isVerified ? "verify" : "unverify"} students: ${error.message}`
      );
    } finally {
      setUpdating(false);
    }
  };

  // Toggle student selection
  const toggleStudentSelection = (studentId) => {
    setSelectedStudents((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  // Select all students
  const selectAllStudents = () => {
    const allIds = students.map((student) => student._id);
    setSelectedStudents(
      selectedStudents.length === allIds.length ? [] : allIds
    );
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchQuery("");
    setSelectedAdmissionYear("all-admission-years");
    setSelectedCurrentYear("all-current-years");
    setSelectedDepartment("all-departments");
    setSelectedBranch("all-branches");
    setSelectedGender("all-genders");
    setSelectedLocation("");
    setSelectedVerificationStatus("all");
    setSelectedBatch("all-batches");
    setSortBy("createdAt");
    setSortOrder("desc");
    setCurrentPage(1);
  };

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Student card component
  const StudentCard = ({ student, isSelected, onToggle, onVerify }) => (
    <Card className="mb-4 transition-all hover:shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <Checkbox
              checked={isSelected}
              onCheckedChange={() => onToggle(student._id)}
              className="mt-1"
            />
            <div>
              <CardTitle className="text-lg">
                {student.firstName} {student.lastName}
              </CardTitle>
              <CardDescription className="flex items-center space-x-2">
                <Mail className="h-4 w-4" />
                <span>{student.email}</span>
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant={student.isVerified ? "default" : "secondary"}>
              {student.isVerified ? (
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
              <User className="h-3 w-3 mr-1" />
              Student
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground mb-4">
          {student.rollNumber && (
            <div className="flex items-center space-x-2">
              <span className="font-medium">Roll Number:</span>
              <span>{student.rollNumber}</span>
            </div>
          )}
          {student.branch && (
            <div className="flex items-center space-x-2">
              <span className="font-medium">Branch:</span>
              <span>{student.branch}</span>
            </div>
          )}
          {student.year && (
            <div className="flex items-center space-x-2">
              <BookOpen className="h-4 w-4" />
              <span>{student.year} Year</span>
            </div>
          )}
          {student.batch && (
            <div className="flex items-center space-x-2">
              <GraduationCap className="h-4 w-4" />
              <span>Batch {student.batch}</span>
            </div>
          )}
          {student.cgpa && (
            <div className="flex items-center space-x-2">
              <Award className="h-4 w-4" />
              <span>CGPA: {student.cgpa}</span>
            </div>
          )}
          {student.phone && (
            <div className="flex items-center space-x-2">
              <Phone className="h-4 w-4" />
              <span>{student.phone}</span>
            </div>
          )}
          {student.location && (
            <div className="flex items-center space-x-2">
              <MapPin className="h-4 w-4" />
              <span>{student.location}</span>
            </div>
          )}
          {student.admissionYear && (
            <div className="flex items-center space-x-2">
              <span className="font-medium">Admission:</span>
              <span>{student.admissionYear}</span>
            </div>
          )}
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>
              Registered: {new Date(student.createdAt).toLocaleDateString()}
            </span>
          </div>
          <div className="flex space-x-2">
            {!student.isVerified && (
              <Button
                size="sm"
                onClick={() =>
                  onVerify(
                    student._id,
                    true,
                    `${student.firstName} ${student.lastName}`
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
            {student.isVerified && (
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  onVerify(
                    student._id,
                    false,
                    `${student.firstName} ${student.lastName}`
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
            <p className="text-muted-foreground">
              Loading student directory...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Student Directory</h1>
        <p className="text-muted-foreground">
          Manage and verify student profiles with advanced filtering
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
                  {statistics.totalStudents || 0}
                </p>
                <p className="text-muted-foreground">Total Students</p>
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
                  {statistics.verifiedStudents || 0}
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
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Award className="h-8 w-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">{students.length}</p>
                <p className="text-muted-foreground">Current Page</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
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
                  placeholder="Search students..."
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

            {/* Admission Year */}
            <div>
              <Label htmlFor="admission-year">Admission Year</Label>
              <Select
                value={selectedAdmissionYear}
                onValueChange={setSelectedAdmissionYear}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Years" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-admission-years">All Years</SelectItem>
                  {filters.admissionYears?.map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Current Year */}
            <div>
              <Label htmlFor="current-year">Current Year</Label>
              <Select
                value={selectedCurrentYear}
                onValueChange={setSelectedCurrentYear}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Years" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-current-years">All Years</SelectItem>
                  {filters.currentYears?.map((year) => (
                    <SelectItem key={year} value={year}>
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

            {/* Batch */}
            <div>
              <Label htmlFor="batch">Batch</Label>
              <Select value={selectedBatch} onValueChange={setSelectedBatch}>
                <SelectTrigger>
                  <SelectValue placeholder="All Batches" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-batches">All Batches</SelectItem>
                  {filters.batches?.map((batch) => (
                    <SelectItem key={batch} value={batch.toString()}>
                      {batch}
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
                  <SelectItem value="year-asc">Year 1st to 4th</SelectItem>
                  <SelectItem value="year-desc">Year 4th to 1st</SelectItem>
                  <SelectItem value="cgpa-desc">Highest CGPA</SelectItem>
                  <SelectItem value="cgpa-asc">Lowest CGPA</SelectItem>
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
            <Button onClick={fetchStudents} disabled={loading}>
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
      {selectedStudents.length > 0 && (
        <div className="flex items-center justify-between bg-muted p-4 rounded-lg mb-6">
          <div className="flex items-center space-x-4">
            <Checkbox
              checked={
                selectedStudents.length === students.length &&
                students.length > 0
              }
              onCheckedChange={selectAllStudents}
            />
            <span className="text-sm font-medium">
              {selectedStudents.length} of {students.length} selected
            </span>
          </div>
          <div className="flex space-x-2">
            <Button
              onClick={() => verifyBulkStudents(true)}
              disabled={updating}
              className="bg-green-600 hover:bg-green-700"
            >
              {updating ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <CheckCircle className="h-4 w-4 mr-2" />
              )}
              Verify Selected ({selectedStudents.length})
            </Button>
            <Button
              variant="outline"
              onClick={() => verifyBulkStudents(false)}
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

      {/* Students List */}
      {students.length > 0 ? (
        <>
          {students.map((studentItem) => (
            <StudentCard
              key={studentItem._id}
              student={studentItem}
              isSelected={selectedStudents.includes(studentItem._id)}
              onToggle={toggleStudentSelection}
              onVerify={verifyStudent}
            />
          ))}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <div className="text-sm text-muted-foreground">
                Showing {pagination.from} to {pagination.to} of{" "}
                {pagination.totalCount} students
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
            <h3 className="text-lg font-semibold mb-2">No students found</h3>
            <p className="text-muted-foreground">
              No students match your current filters. Try adjusting your search
              criteria.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
