// "use client";
// import React, { useEffect, useState } from "react";

// import Link from "next/link";

// import { usePathname, useRouter } from "next/navigation";
// import { toast } from "sonner";
// import axios from "axios";

// import {
//   CommandDialog,
//   CommandEmpty,
//   CommandGroup,
//   CommandInput,
//   CommandItem,
//   CommandList,
//   CommandSeparator,
//   CommandShortcut,
// } from "@/components/ui/command";

// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuLabel,
//   DropdownMenuSeparator,
//   DropdownMenuSub,
//   DropdownMenuSubContent,
//   DropdownMenuSubTrigger,
//   DropdownMenuTrigger,
// } from "./ui/dropdown-menu";

// import {
//   ChevronDown,
//   User,
//   GraduationCap,
//   Briefcase,
//   BookOpen,
//   Gift,
//   MessageCircle,
//   MessagesSquare,
//   Bell,
//   UserCircle,
//   LogOut,
//   LucideEdit,
//   HelpCircle,
//   Calendar,
//   PlusCircle,
//   Smile,
//   Calculator,
//   CreditCard,
//   Settings,
//   PlusSquare,
//   Newspaper,
//   UserStarIcon,
//   UserCheck2,
//   MessageCircleMoreIcon,
//   BellRingIcon,
//   Edit,
//   HelpCircleIcon,
//   Menu,
//   Compass,
//   ClipboardList,
// } from "lucide-react";

// import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

// import {
//   Sheet,
//   SheetClose,
//   SheetContent,
//   SheetHeader,
//   SheetTitle,
//   SheetTrigger,
// } from "./ui/sheet";
// import {
//   Accordion,
//   AccordionContent,
//   AccordionItem,
//   AccordionTrigger,
// } from "./ui/accordion";
// import { cn } from "@/lib/utils";
// import Image from "next/image";
// import ScrollProgress from "./Scroll-Progress";

// const navItems = [
//   {
//     label: "Network",
//     items: [
//       {
//         label: "ALumni-Directory",
//         icon: GraduationCap,
//         link: "/alumni-directory",
//       },
//       {
//         label: "Student Directory",
//         icon: User,
//         link: "/student-directory",
//       },
//     ],
//   },
//   {
//     label: "Careers",
//     items: [
//       {
//         label: "Jobs",
//         link: "/jobs",
//         icon: Briefcase,
//       },
//       {
//         label: "Internships",
//         link: "/internships",
//         icon: BookOpen,
//       },
//     ],
//   },
//   {
//     label: "Events",
//     items: [
//       {
//         label: "Browse Events",
//         link: "/events",
//         icon: Calendar,
//       },
//       {
//         label: "Host Event",
//         link: "/events/host",
//         icon: PlusCircle,
//       },
//     ],
//   },
//   {
//     label: "Feed",
//     items: [
//       {
//         label: "Browse Feed",
//         link: "/feed",
//         icon: Compass,
//       },
//       {
//         label: "Add Post",
//         link: "/feed/create",
//         icon: PlusCircle,
//       },
//     ],
//   },
//   {
//     label: "Mentorship",
//     items: [
//       {
//         label: "Browse Mentors",
//         link: "/mentorships",
//         icon: UserStarIcon,
//       },
//       {
//         label: "Be a Mentor",
//         link: "/mentorships/be-a-mentor",
//         icon: UserCheck2,
//       },
//     ],
//   },
//   {
//     label: "More",
//     items: [
//       {
//         label: "Interviews",
//         link: "/interviews",
//         icon: ClipboardList,
//       },
//     ],
//   },
// ];

// const Navbar = () => {
//   const [user, setUser] = useState({});

//   const router = useRouter();
//   const pathname = usePathname();

//   const [commandOpen, setCommandOpen] = useState(false);
//   const [isLoggingOut, setIsLoggingOut] = useState(false);

//   useEffect(() => {
//     axios
//       .get("/api/auth/user", { withCredentials: true })
//       .then((response) => {
//         console.log(response);
//         if (response.data.success) {
//           setUser(response.data.user);
//         }
//       })
//       .catch((error) => {});
//   }, []);

//   const handleLogout = async () => {
//     setIsLoggingOut(true);

//     try {
//       const response = await axios.post(
//         "/api/auth/logout",
//         {},
//         { withCredentials: true }
//       );

//       console.log(response);
//       if (response.data.success) {
//         toast.success("Logged out successfully", {
//           description: "You have been securely logged out",
//           duration: 3000,
//         });
//         router.push("/login");
//       }
//     } catch (error) {
//     } finally {
//       setIsLoggingOut(false);
//     }
//   };
//   useEffect(() => {
//     const down = (e) => {
//       if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
//         e.preventDefault();
//         setCommandOpen((open) => !open);
//       }
//     };

//     document.addEventListener("keydown", down);
//     return () => document.removeEventListener("keydown", down);
//   }, []);

//   const [active, setActive] = useState("");

//   return (
//     <>
//       <header className="w-full fixed top-0 bg-white border-b z-50 border-gray-200">
//         <div className="w-full  max-auto px-2 lg:px-4">
//           <div className="flex items-center justify-between h-16">
//             <div className="flex items-center gap-10">
//               <Link href="/">
//                 <Image
//                   width={120}
//                   height={80}
//                   alt="AlmaSync"
//                   src="/almasync.png"
//                 />
//               </Link>

//               <nav className="hidden lg:flex items-center space-x-6">
//                 {navItems.map((section, idx) => (
//                   <DropdownMenu
//                     key={idx}
//                     open={active === section.label}
//                     onOpenChange={(isOpen) =>
//                       setActive(isOpen ? section.label : null)
//                     }
//                   >
//                     <DropdownMenuTrigger
//                       asChild
//                       className="outline-none cursor-pointer"
//                     >
//                       <div className="flex items-center text-sm gap-1 cursor-pointer">
//                         <span className="font-semibold">{section.label}</span>
//                         <ChevronDown
//                           className={`h-4 w-4 mt-1 transition-transform duration-200 ${
//                             active === section.label ? "rotate-180" : ""
//                           }`}
//                         />
//                       </div>
//                     </DropdownMenuTrigger>

//                     <DropdownMenuContent
//                       className="w-50 space-y-0.5 text-sm"
//                       sideOffset={16}
//                       align="start"
//                     >
//                       {section.items.map((item) => (
//                         <DropdownMenuItem
//                           asChild
//                           key={item.label}
//                           className="flex items-center text-sm"
//                         >
//                           <Link
//                             href={item.link}
//                             className="flex items-center text-sm"
//                           >
//                             <item.icon className="mr-1 h-4 w-4" />
//                             {item.label}
//                           </Link>
//                         </DropdownMenuItem>
//                       ))}
//                     </DropdownMenuContent>
//                   </DropdownMenu>
//                 ))}
//               </nav>
//             </div>
//             <div className="flex items-center sm:gap-4 gap-2">
//               <button
//                 onClick={() => {
//                   setCommandOpen((open) => true);
//                 }}
//                 type="button"
//                 className="relative  w-32 sm:w-36 lg:w-40 h-8 rounded-xl border border-border bg-background pl-10 pr-16 text-sm text-foreground/90 outline-none focus-visible:border-ring/60 focus-visible:ring-2 focus-visible:ring-ring/20 flex items-center justify-start"
//               >
//                 <svg
//                   aria-hidden="true"
//                   className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70"
//                   viewBox="0 0 24 24"
//                   fill="none"
//                   stroke="currentColor"
//                   strokeWidth="2"
//                   strokeLinecap="round"
//                   strokeLinejoin="round"
//                 >
//                   <circle cx="11" cy="11" r="7" />
//                   <line x1="21" y1="21" x2="16.65" y2="16.65" />
//                 </svg>

//                 <span className="text-muted-foreground/50">Search</span>

//                 <kbd
//                   aria-hidden="true"
//                   className="pointer-events-none select-none absolute right-2 top-1/2 -translate-y-1/2 rounded-md border border-border bg-background px-2 py-1 text-[11px] leading-none text-muted-foreground/80 shadow-sm"
//                 >
//                   ⌘K
//                 </kbd>
//               </button>

//               <Link href={"/messaging"}>
//                 <MessageCircleMoreIcon className="h-5.5 w-5.5 text-gray-600 hover:text-gray-800" />
//               </Link>
//               <Link href={"/notifications"}>
//                 <Bell className="h-6 w-6 text-gray-600 hover:text-gray-800" />
//               </Link>
//               <DropdownMenu className={""}>
//                 <DropdownMenuTrigger className={"cursor-pointer "} asChild>
//                   <div className="flex items-center">
//                     {user?.profileImage ? (
//                       <Avatar>
//                         <AvatarImage src={user.profileImage} />

//                         <AvatarFallback>
//                           <User />
//                         </AvatarFallback>
//                       </Avatar>
//                     ) : (
//                       <>
//                         <User className="h-5.5 w-5.5 text-gray-600 hover:text-gray-800" />
//                       </>
//                     )}
//                   </div>
//                 </DropdownMenuTrigger>
//                 <DropdownMenuContent
//                   sideOffset={16}
//                   side={"bottom"}
//                   align={"end"}
//                   className={"w-68"}
//                 >
//                   <DropdownMenuItem className={"flex items-center"}>
//                     <Avatar>
//                       <AvatarImage src="/bvrit-admin.png" />
//                       <AvatarFallback>
//                         <User />
//                       </AvatarFallback>
//                     </Avatar>
//                     <div className="flex flex-col">
//                       <span className="font-semibold">
//                         {user
//                           ? user.firstName + " " + user.lastName
//                           : "User Name"}
//                       </span>
//                       <span className="text-sm text-muted-foreground">
//                         {user ? user.email : "email"}
//                       </span>
//                     </div>
//                   </DropdownMenuItem>
//                   <DropdownMenuSeparator />
//                   <DropdownMenuItem
//                     className={"flex items-center overflow-hidden "}
//                   >
//                     <UserCircle />
//                     <Link href={"/profile"}>Profile</Link>
//                   </DropdownMenuItem>
//                   <DropdownMenuItem>
//                     <LucideEdit />

//                     <Link href={"/profile/edit"}>Edit Profile</Link>
//                   </DropdownMenuItem>

//                   <DropdownMenuSeparator />
//                   <DropdownMenuItem
//                     className={
//                       "flex items-center overflow-hidden cursor-pointer"
//                     }
//                   >
//                     <HelpCircle />

//                     <span className="">Help</span>
//                   </DropdownMenuItem>
//                   <DropdownMenuItem
//                     className="flex items-center overflow-hidden cursor-pointer"
//                     disabled={isLoggingOut}
//                     onSelect={(e) => e.preventDefault()} // <-- stops menu from closing
//                     onClick={handleLogout}
//                   >
//                     <LogOut className="text-red-500" />
//                     <span className="text-red-500 ml-2">
//                       {isLoggingOut ? "Logging out..." : "Logout"}
//                     </span>
//                   </DropdownMenuItem>
//                 </DropdownMenuContent>
//               </DropdownMenu>

//               <Sheet>
//                 <SheetTrigger asChild>
//                   <button
//                     variant="outline"
//                     aria-label="Open menu"
//                     className={"lg:hidden"}
//                   >
//                     <Menu className="h-5 w-5" aria-hidden="true" />
//                     <span className="sr-only">Open menu</span>
//                   </button>
//                 </SheetTrigger>

//                 <SheetContent
//                   side="right"
//                   className="w-70 max-w-[85vw] px-0 lg:hidden"
//                 >
//                   <SheetHeader className="px-4">
//                     <SheetTitle className="text-pretty">Menu</SheetTitle>
//                   </SheetHeader>

//                   <nav
//                     aria-label="Mobile navigation"
//                     className="mt-1 h-[calc(100vh-4rem)] overflow-y-auto"
//                   >
//                     <Accordion type="multiple" className="w-full">
//                       {navItems.map((section, idx) => (
//                         <AccordionItem
//                           key={section.label}
//                           value={`section-${idx}`}
//                           className="border-b-0"
//                         >
//                           <AccordionTrigger className="px-4 text-base no-underline hover:no-underline cursor-pointer">
//                             {section.label}
//                           </AccordionTrigger>
//                           <AccordionContent className="px-2">
//                             <ul className="flex flex-col gap-1">
//                               {section.items.map((item) => {
//                                 const active = pathname === item.link;
//                                 return (
//                                   <li key={item.label}>
//                                     {/* Close the sheet when a link is clicked */}
//                                     <SheetClose asChild>
//                                       <div
//                                         className={cn(
//                                           "rounded-md flex items-center px-3 py-0.5 text-sm transition-colors",
//                                           active
//                                             ? "bg-primary/10 text-primary"
//                                             : "hover:bg-muted"
//                                         )}
//                                       >
//                                         <item.icon className="h-4.5 w-4.5" />
//                                         <Link
//                                           href={item.link}
//                                           className={cn(
//                                             "block rounded-md px-3 py-2 text-sm transition-colors",
//                                             active
//                                               ? "bg-primary/10 text-primary"
//                                               : "hover:bg-muted"
//                                           )}
//                                           aria-current={
//                                             active ? "page" : undefined
//                                           }
//                                         >
//                                           {item.label}
//                                         </Link>
//                                       </div>
//                                     </SheetClose>
//                                   </li>
//                                 );
//                               })}
//                             </ul>
//                           </AccordionContent>
//                         </AccordionItem>
//                       ))}
//                     </Accordion>
//                   </nav>
//                 </SheetContent>
//               </Sheet>
//             </div>
//           </div>
//         </div>
//         <ScrollProgress />
//       </header>

//       <CommandDialog open={commandOpen} onOpenChange={setCommandOpen}>
//         <CommandInput placeholder="Type a command or search..." />
//         <CommandList>
//           <CommandEmpty>No results found.</CommandEmpty>
//           <CommandGroup heading="Networking">
//             <CommandItem
//               onSelect={() => {
//                 router.push("/alumni-directory");
//                 setCommandOpen((open) => false);
//               }}
//             >
//               <GraduationCap />
//               <span>Alumni Directory</span>
//             </CommandItem>

//             <CommandItem
//               onSelect={() => {
//                 router.push("/student-directory");
//                 setCommandOpen((open) => false);
//               }}
//             >
//               <User />
//               <span>Student Directory</span>
//             </CommandItem>
//           </CommandGroup>
//           <CommandSeparator />
//           <CommandGroup heading="Careers">
//             <CommandItem
//               onSelect={() => {
//                 router.push("/job-portal");
//                 setCommandOpen((open) => false);
//               }}
//             >
//               <Briefcase />
//               <span>Jobs</span>
//             </CommandItem>

//             <CommandItem
//               onSelect={() => {
//                 router.push("/job-portal/create");
//                 setCommandOpen((open) => false);
//               }}
//             >
//               <PlusCircle />
//               <span>Add Job</span>
//             </CommandItem>

//             <CommandItem
//               onSelect={() => {
//                 router.push("/internship-portal");
//                 setCommandOpen((open) => false);
//               }}
//             >
//               <BookOpen />
//               <span>Internships</span>
//             </CommandItem>

//             <CommandItem
//               onSelect={() => {
//                 router.push("/internship-portal/create");
//                 setCommandOpen((open) => false);
//               }}
//             >
//               <PlusCircle />
//               <span>Add Internship</span>
//             </CommandItem>
//           </CommandGroup>
//           <CommandSeparator />
//           <CommandGroup heading="Events">
//             <CommandItem
//               onSelect={() => {
//                 router.push("/events");
//                 setCommandOpen((open) => false);
//               }}
//             >
//               <Calendar />
//               <span>Browse Events</span>
//             </CommandItem>

//             <CommandItem
//               onSelect={() => {
//                 router.push("/events/host");
//                 setCommandOpen((open) => false);
//               }}
//             >
//               <PlusCircle />
//               <span>Host Event</span>
//             </CommandItem>
//           </CommandGroup>

//           <CommandSeparator />
//           <CommandGroup heading="Feed">
//             <CommandItem
//               onSelect={() => {
//                 router.push("/feed");
//                 setCommandOpen((open) => false);
//               }}
//             >
//               <Newspaper />
//               <span>Browse Posts</span>
//             </CommandItem>

//             <CommandItem
//               onSelect={() => {
//                 router.push("/feed/create");
//                 setCommandOpen((open) => false);
//               }}
//             >
//               <PlusSquare />
//               <span>Create Post</span>
//             </CommandItem>
//           </CommandGroup>
//           <CommandSeparator />
//           <CommandGroup heading="Mentorship">
//             <CommandItem
//               onSelect={() => {
//                 router.push("/mentorships");
//                 setCommandOpen((open) => false);
//               }}
//             >
//               <UserStarIcon />
//               <span>Browse Mentors</span>
//             </CommandItem>

//             <CommandItem
//               onSelect={() => {
//                 router.push("/mentorships/be-a-mentor");
//                 setCommandOpen((open) => false);
//               }}
//             >
//               <UserCheck2 />
//               <span>Be a Mentor</span>
//             </CommandItem>
//           </CommandGroup>
//           <CommandSeparator />
//           <CommandGroup heading="Profile">
//             <CommandItem
//               onSelect={() => {
//                 router.push("/profile");
//                 setCommandOpen((open) => false);
//               }}
//             >
//               <UserCircle />
//               <span>View Profile</span>
//             </CommandItem>

//             <CommandItem
//               onSelect={() => {
//                 router.push("/profile/edit");
//                 setCommandOpen((open) => false);
//               }}
//             >
//               <Edit />
//               <span>Edit Profile</span>
//             </CommandItem>
//           </CommandGroup>

//           <CommandSeparator />
//           <CommandGroup heading="Others">
//             <CommandItem
//               onSelect={() => {
//                 router.push("/notifications");
//                 setCommandOpen((open) => false);
//               }}
//             >
//               <BellRingIcon />
//               <span>Notifications</span>
//             </CommandItem>
//             <CommandItem
//               onSelect={() => {
//                 router.push("/messaging");
//                 setCommandOpen((open) => false);
//               }}
//             >
//               <MessagesSquare />
//               <span>Messages</span>
//             </CommandItem>
//             <CommandItem
//               onSelect={() => {
//                 router.push("/support");
//                 setCommandOpen((open) => false);
//               }}
//             >
//               <HelpCircleIcon />
//               <span>Support</span>
//             </CommandItem>
//           </CommandGroup>
//         </CommandList>
//       </CommandDialog>
//     </>
//   );
// };

// export default Navbar;

import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

import {
  ChevronDown,
  User,
  GraduationCap,
  Briefcase,
  BookOpen,
  Gift,
  MessageCircle,
  MessagesSquare,
  Bell,
  UserCircle,
  LogOut,
  LucideEdit,
  HelpCircle,
  Calendar,
  PlusCircle,
  Smile,
  Calculator,
  CreditCard,
  Settings,
  PlusSquare,
  Newspaper,
  UserStarIcon,
  UserCheck2,
  MessageCircleMoreIcon,
  BellRingIcon,
  Edit,
  HelpCircleIcon,
  Menu,
  Compass,
  ClipboardList,
  MessageSquareIcon,
  Search,
} from "lucide-react";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { usePathname, useRouter } from "next/navigation";

import axios from "axios";
import { toast } from "sonner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";
import { cn } from "@/lib/utils";
import ScrollProgress from "./Scroll-Progress";

const Navbar = () => {
  const navItems = [
    {
      label: "Network",
      items: [
        {
          label: "ALumni-Directory",
          icon: GraduationCap,
          link: "/alumni-directory",
        },
        {
          label: "Student Directory",
          icon: User,
          link: "/student-directory",
        },
      ],
    },
    {
      label: "Careers",
      items: [
        {
          label: "Jobs",
          link: "/jobs",
          icon: Briefcase,
        },
        {
          label: "Internships",
          link: "/internships",
          icon: BookOpen,
        },
      ],
    },
    {
      label: "Events",
      items: [
        {
          label: "Browse Events",
          link: "/events",
          icon: Calendar,
        },
        {
          label: "Host Event",
          link: "/events/host",
          icon: PlusCircle,
        },
      ],
    },
    {
      label: "Feed",
      items: [
        {
          label: "Browse Feed",
          link: "/feed",
          icon: Compass,
        },
        {
          label: "Add Post",
          link: "/feed/create",
          icon: PlusCircle,
        },
      ],
    },
    {
      label: "Mentorship",
      items: [
        {
          label: "Browse Mentors",
          link: "/mentorships",
          icon: UserStarIcon,
        },
        {
          label: "Be a Mentor",
          link: "/mentorships/be-a-mentor",
          icon: UserCheck2,
        },
      ],
    },
    {
      label: "More",
      items: [
        {
          label: "Interviews",
          link: "/interviews",
          icon: ClipboardList,
        },
      ],
    },
  ];

  const [user, setUser] = useState({});

  const router = useRouter();
  const pathname = usePathname();

  const [commandOpen, setCommandOpen] = useState(false);

  const [active, setActive] = useState("");

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    axios
      .get("/api/auth/user", { withCredentials: true })
      .then((response) => {
        console.log(response);
        if (response.data.success) {
          setUser(response.data.user);
        }
      })
      .catch((error) => {});
  }, []);

  useEffect(() => {
    const down = (e) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const handleLogout = async () => {
    setIsLoggingOut(true);

    try {
      const response = await axios.post(
        "/api/auth/logout",
        {},
        { withCredentials: true }
      );

      console.log(response);
      if (response.data.success) {
        toast.success("Logged out successfully", {
          description: "You have been securely logged out",
          duration: 3000,
        });
        router.push("/login");
      }
    } catch (error) {
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <>
      <header className="inset-x-0 z-50">
        <div className={`transition-all duration-300`}>
          <div className="max-w-[1440px] mx-auto px-2">
            <nav className="h-20 flex items-center justify-between  gap-0">
              <Link
                href="/"
                className="flex-shrink-0 relative group"
                data-discover="true"
              >
                <div tabIndex={0} style={{ transform: "none" }}>
                  <Image
                    width={120}
                    height={80}
                    alt="AlmaSync"
                    src="/almasync.png"
                  />
                </div>
              </Link>
              <div className="hidden lg:flex flex-1 items-center justify-center px-8">
                <div className="flex items-center space-x-6">
                  {navItems.map((section, idx) => (
                    <DropdownMenu
                      key={idx}
                      open={active === section.label}
                      onOpenChange={(isOpen) =>
                        setActive(isOpen ? section.label : null)
                      }
                    >
                      <DropdownMenuTrigger
                        asChild
                        className="outline-none cursor-pointer"
                      >
                        <div className="flex items-center text-sm gap-1 cursor-pointer">
                          <span className="font-semibold">{section.label}</span>
                          <ChevronDown
                            className={`h-4 w-4 mt-1 transition-transform duration-200 ${
                              active === section.label ? "rotate-180" : ""
                            }`}
                          />
                        </div>
                      </DropdownMenuTrigger>

                      <DropdownMenuContent
                        className="w-50 space-y-0.5 text-sm"
                        sideOffset={16}
                        align="start"
                      >
                        {section.items.map((item) => (
                          <DropdownMenuItem
                            asChild
                            key={item.label}
                            className="flex items-center text-sm"
                          >
                            <Link
                              href={item.link}
                              className="flex items-center text-sm"
                            >
                              <item.icon className="mr-1 h-4 w-4" />
                              {item.label}
                            </Link>
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ))}
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  className="relative p-1.5 sm:hidden rounded-xl bg-gradient-to-b hover:cursor-pointer from-gray-50 to-gray-100  hover:from-gray-100 hover:to-gray-200 border border-gray-200/50 transition-all  duration-200"
                  tabIndex={0}
                  style={{ transform: "none" }}
                  onClick={() => {
                    setCommandOpen((open) => true);
                  }}
                >
                  <Search className="w-5 h-5" />
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-400/0 to-blue-400/0 hover:from-blue-400/5 hover:to-purple-400/5 transition-colors"></div>
                </button>

                <button
                  onClick={() => {
                    setCommandOpen((open) => true);
                  }}
                  type="button"
                  className="relative hidden sm:flex w-36 lg:w-40 h-8 rounded-xl border border-border bg-background pl-10 pr-16 text-sm text-foreground/90 outline-none focus-visible:border-ring/60 focus-visible:ring-2 focus-visible:ring-ring/20  items-center justify-start"
                >
                  <svg
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>

                  <span className="text-muted-foreground/50">Search</span>

                  <kbd
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute right-2 top-1/2 -translate-y-1/2 rounded-md border border-border bg-background px-2 py-1 text-[11px] leading-none text-muted-foreground/80 shadow-sm"
                  >
                    ⌘K
                  </kbd>
                </button>
                <button
                  className="relative p-1.5 rounded-xl bg-gradient-to-b hover:cursor-pointer from-gray-50 to-gray-100  hover:from-gray-100 hover:to-gray-200 border border-gray-200/50 transition-all  duration-200"
                  tabIndex={0}
                  style={{ transform: "none" }}
                >
                  <MessageSquareIcon className="w-5 h-5" />
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-400/0 to-blue-400/0 hover:from-blue-400/5 hover:to-purple-400/5 transition-colors"></div>
                </button>
                <button
                  className="relative p-1.5 rounded-xl bg-gradient-to-b from-gray-50 to-gray-100  hover:from-gray-100 hover:to-gray-200 border border-gray-200/50 transition-all hover:cursor-pointer  duration-200"
                  tabIndex={0}
                  style={{ transform: "none" }}
                >
                  <Bell className="w-5 h-5" />
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-400/0 to-blue-400/0 hover:from-blue-400/5 hover:to-purple-400/5 transition-colors"></div>
                </button>
                <DropdownMenu className={""}>
                  <DropdownMenuTrigger className={"cursor-pointer "} asChild>
                    <div
                      className="flex items-center space-x-3 p-1.5 rounded-xl hover:bg-gray-50  group"
                      tabIndex={0}
                    >
                      <div className="relative">
                        {!user.profileImage ? (
                          <User />
                        ) : (
                          <img
                            src={user.profileImage}
                            alt="Profile"
                            className="h-8 w-8 rounded-lg object-cover ring-2 ring-white"
                          />
                        )}
                        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full ring-2 ring-white"></span>
                      </div>

                      <ChevronDown className="w-4 h-4 text-gray-400 transition-transform duration-200 group-hover:text-gray-600" />
                    </div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    sideOffset={16}
                    side={"bottom"}
                    align={"end"}
                    className={"w-72 bg-white"}
                  >
                    <div className="relative px-4 py-4 bg-gradient-to-br from-blue-50 to-indigo-50">
                      <div className="flex items-start space-x-3">
                        {!user.profileImage ? (
                          <User className="w-[40px] h-[40px]" />
                        ) : (
                          <img
                            src={user.profileImage}
                            alt="Profile"
                            width="48"
                            height="48"
                            className="h-12 w-12 rounded-lg object-cover ring-2 ring-white"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate">
                            {(user.firstName || user.lastName) &&
                              user.firstName + user.lastName}
                          </p>
                          <p className="text-sm text-gray-500 truncate"></p>
                          <div className="mt-2 flex items-center space-x-2">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              {user.isProfileVerified
                                ? `Verified ${user.role}`
                                : `Unverified ${user.role}`}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="p-2 bg-white">
                      <div className="lg:hidden space-y-1">
                        <Accordion
                          type="multiple"
                          className="w-full text-sm space-y-1" // smaller base font
                        >
                          {navItems.map((section, idx) => (
                            <AccordionItem
                              key={section.label}
                              value={`section-${idx}`}
                              className="border-b-0"
                            >
                              <AccordionTrigger className="px-1.5 py-2 text-sm font-medium no-underline hover:no-underline cursor-pointer hover:bg-gray-50 rounded-md transition">
                                {section.label}
                              </AccordionTrigger>

                              <AccordionContent className="px-2 py-1">
                                <ul className="flex flex-col gap-1">
                                  {section.items.map((item) => {
                                    const active = pathname === item.link;
                                    return (
                                      <li key={item.label}>
                                        <div
                                          className={cn(
                                            "flex items-center rounded-md px-2 py-2 text-xs transition-colors",
                                            active
                                              ? "bg-primary/10 text-primary"
                                              : "hover:bg-muted text-gray-700"
                                          )}
                                        >
                                          <item.icon className="h-3.5 w-3.5 mr-1.5" />
                                          <Link
                                            href={item.link}
                                            className={cn(
                                              "block rounded-md text-xs font-normal transition-colors",
                                              active
                                                ? "text-primary"
                                                : "text-gray-600 hover:text-gray-800"
                                            )}
                                            aria-current={
                                              active ? "page" : undefined
                                            }
                                          >
                                            {item.label}
                                          </Link>
                                        </div>
                                      </li>
                                    );
                                  })}
                                </ul>
                              </AccordionContent>
                            </AccordionItem>
                          ))}
                        </Accordion>
                      </div>
                      <div className="space-y-1">
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className={"flex items-center overflow-hidden "}
                        >
                          <UserCircle />
                          <Link href={"/profile"}>Profile</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <LucideEdit />

                          <Link href={"/profile/edit"}>Edit Profile</Link>
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className={
                            "flex items-center overflow-hidden cursor-pointer"
                          }
                        >
                          <HelpCircle />

                          <span className="">Help</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="flex items-center overflow-hidden cursor-pointer"
                          disabled={isLoggingOut}
                          onSelect={(e) => e.preventDefault()} // <-- stops menu from closing
                          onClick={handleLogout}
                        >
                          <LogOut className="text-red-500" />
                          <span className="text-red-500 ml-2">
                            {isLoggingOut ? "Logging out..." : "Logout"}
                          </span>
                        </DropdownMenuItem>
                      </div>
                    </div>

                    {/* <DropdownMenuItem className={"flex items-center"}>
                      <Avatar>
                        <AvatarImage src="/bvrit-admin.png" />
                        <AvatarFallback>
                          <User />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <span className="font-semibold">
                          {user
                            ? user.firstName + " " + user.lastName
                            : "User Name"}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {user ? user.email : "email"}
                        </span>
                      </div>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className={"flex items-center overflow-hidden "}
                    >
                      <UserCircle />
                      <Link href={"/profile"}>Profile</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <LucideEdit />

                      <Link href={"/profile/edit"}>Edit Profile</Link>
                    </DropdownMenuItem>

                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className={
                        "flex items-center overflow-hidden cursor-pointer"
                      }
                    >
                      <HelpCircle />

                      <span className="">Help</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="flex items-center overflow-hidden cursor-pointer"
                      disabled={isLoggingOut}
                      onSelect={(e) => e.preventDefault()} // <-- stops menu from closing
                      onClick={handleLogout}
                    >
                      <LogOut className="text-red-500" />
                      <span className="text-red-500 ml-2">
                        {isLoggingOut ? "Logging out..." : "Logout"}
                      </span>
                    </DropdownMenuItem> */}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </nav>
          </div>
        </div>
      </header>
      <ScrollProgress />
      <CommandDialog open={commandOpen} onOpenChange={setCommandOpen}>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Networking">
            <CommandItem
              onSelect={() => {
                router.push("/alumni-directory");
                setCommandOpen((open) => false);
              }}
            >
              <GraduationCap />
              <span>Alumni Directory</span>
            </CommandItem>

            <CommandItem
              onSelect={() => {
                router.push("/student-directory");
                setCommandOpen((open) => false);
              }}
            >
              <User />
              <span>Student Directory</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Careers">
            <CommandItem
              onSelect={() => {
                router.push("/job-portal");
                setCommandOpen((open) => false);
              }}
            >
              <Briefcase />
              <span>Jobs</span>
            </CommandItem>

            <CommandItem
              onSelect={() => {
                router.push("/job-portal/create");
                setCommandOpen((open) => false);
              }}
            >
              <PlusCircle />
              <span>Add Job</span>
            </CommandItem>

            <CommandItem
              onSelect={() => {
                router.push("/internship-portal");
                setCommandOpen((open) => false);
              }}
            >
              <BookOpen />
              <span>Internships</span>
            </CommandItem>

            <CommandItem
              onSelect={() => {
                router.push("/internship-portal/create");
                setCommandOpen((open) => false);
              }}
            >
              <PlusCircle />
              <span>Add Internship</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Events">
            <CommandItem
              onSelect={() => {
                router.push("/events");
                setCommandOpen((open) => false);
              }}
            >
              <Calendar />
              <span>Browse Events</span>
            </CommandItem>

            <CommandItem
              onSelect={() => {
                router.push("/events/host");
                setCommandOpen((open) => false);
              }}
            >
              <PlusCircle />
              <span>Host Event</span>
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />
          <CommandGroup heading="Feed">
            <CommandItem
              onSelect={() => {
                router.push("/feed");
                setCommandOpen((open) => false);
              }}
            >
              <Newspaper />
              <span>Browse Posts</span>
            </CommandItem>

            <CommandItem
              onSelect={() => {
                router.push("/feed/create");
                setCommandOpen((open) => false);
              }}
            >
              <PlusSquare />
              <span>Create Post</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Mentorship">
            <CommandItem
              onSelect={() => {
                router.push("/mentorships");
                setCommandOpen((open) => false);
              }}
            >
              <UserStarIcon />
              <span>Browse Mentors</span>
            </CommandItem>

            <CommandItem
              onSelect={() => {
                router.push("/mentorships/be-a-mentor");
                setCommandOpen((open) => false);
              }}
            >
              <UserCheck2 />
              <span>Be a Mentor</span>
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup heading="Profile">
            <CommandItem
              onSelect={() => {
                router.push("/profile");
                setCommandOpen((open) => false);
              }}
            >
              <UserCircle />
              <span>View Profile</span>
            </CommandItem>

            <CommandItem
              onSelect={() => {
                router.push("/profile/edit");
                setCommandOpen((open) => false);
              }}
            >
              <Edit />
              <span>Edit Profile</span>
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />
          <CommandGroup heading="Others">
            <CommandItem
              onSelect={() => {
                router.push("/notifications");
                setCommandOpen((open) => false);
              }}
            >
              <BellRingIcon />
              <span>Notifications</span>
            </CommandItem>
            <CommandItem
              onSelect={() => {
                router.push("/messaging");
                setCommandOpen((open) => false);
              }}
            >
              <MessagesSquare />
              <span>Messages</span>
            </CommandItem>
            <CommandItem
              onSelect={() => {
                router.push("/support");
                setCommandOpen((open) => false);
              }}
            >
              <HelpCircleIcon />
              <span>Support</span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
};

export default Navbar;
