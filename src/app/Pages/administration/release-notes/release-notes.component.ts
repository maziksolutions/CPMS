import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ShipmasterService } from 'src/app/services/shipmaster.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import * as XLSX from 'xlsx';
declare let Swal, $: any;
@Component({
  selector: 'app-release-notes',
  templateUrl: './release-notes.component.html',
  styleUrls: ['./release-notes.component.css']
})
export class ReleaseNotesComponent {
showAddForm: boolean = false;
showPreview: boolean = false;
releaseForm!: FormGroup;
sectionForm!: FormGroup;
addedSections: any[] = [];
groupedReleaseNotes: { year: string, notes: any[] }[] = [];
themeColors: string[] = ['success', 'primary', 'warning', 'purple'];
selectedPreviewData: any = null;editingReleaseId: number = 0;
editingSectionIndex: number = -1;
searchTerm: string = '';
selectedYear: string = 'All Years';
selectedType: string = 'All Types';
selectedModule: string = 'All Modules';
allReleaseNotes: any[] = []; 
filteredReleaseNotes: any[] = [];
isLoading: boolean = true;
constructor(private fb: FormBuilder,private shipmasterService: ShipmasterService, private swal: SwalToastService) {}

  ngOnInit() {
    this.loadReleaseNotes();
    this.releaseForm = this.fb.group({
      version: ['', Validators.required],
      releaseDate: ['', Validators.required],
      environment: ['', Validators.required],
      releaseType: ['', Validators.required],
      modules: ['', Validators.required],
      title: ['', Validators.required],
      description: [''],
      status:['']
    });

    this.sectionForm = this.fb.group({
      sectionType: [''],
      sectionTitle: [''],
      description: [''],
      impact: [''],
      sectionPoints: ['']
    });
  }

  loadReleaseNotes() {
    this.isLoading = true;
    this.shipmasterService.getReleaseNotes().subscribe({
      next: (response) => {
        this.allReleaseNotes = response.data; 
        
        this.filteredReleaseNotes = [...this.allReleaseNotes]; 
        if (response.isSuccess) {
          this.groupNotesByYear(response.data);
        }
        this.isLoading = false;
      },
      error: (err) => console.error("Error fetching release notes", err)
    });
  }

  groupNotesByYear(data: any[]) {
    const groups = data.reduce((acc, note) => {
      const year = new Date(note.releaseDate).getFullYear().toString();
      if (!acc[year]) acc[year] = [];
      acc[year].push(note);
      return acc;
    }, {});

    this.groupedReleaseNotes = Object.keys(groups)
      .sort((a, b) => Number(b) - Number(a))
      .map(year => ({
        year: year,
        notes: groups[year]
      }));
  }

  selectSectionType(type: string) {
    this.sectionForm.patchValue({ sectionType: type });
  }

addSectionToList() {
  if (!this.sectionForm.value.sectionType) {
     this.swal.info('Please enter a SectionType.');
    return;
  }
  if (!this.sectionForm.value.sectionTitle) {
     this.swal.info('Please enter a Section Title.');
    return;
  }
  if (!this.sectionForm.value.description) {
     this.swal.info('Please enter a Description.');
    return;
  }
  if (!this.sectionForm.value.impact) {
     this.swal.info('Please enter the Impact.');
    return;
  }
  
  if (this.editingSectionIndex !== -1) {
    const existingDetailId = this.addedSections[this.editingSectionIndex].detailId || 0;
    
    this.addedSections[this.editingSectionIndex] = {
        ...this.sectionForm.value,
        detailId: existingDetailId 
    };
    
    this.editingSectionIndex = -1;
  } else {
    this.addedSections.push({
        ...this.sectionForm.value,
        detailId: 0 
    });
  }
  
  this.sectionForm.reset({
    sectionType: '',
    sectionTitle: '',
    description: '',
    impact: '',
    sectionPoints: ''
  });
}

 editSection(index: number) {
  this.sectionForm.patchValue(this.addedSections[index]);
  this.editingSectionIndex = index;
}

 deleteSection(index: number) {
    Swal.fire({
      title: 'Remove Section?',
      html: `Are you sure you want to remove this section?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No',
      confirmButtonColor: '#dc3545' 
    }).then((result: any) => {
      if (result.value) {
        this.addedSections.splice(index, 1);
      }
    });
  }

openNewForm() {
    let isDraftExist = false;
    
    for (const group of this.groupedReleaseNotes) {
        if (group.notes.some(note => note.status === 'Draft')) {
            isDraftExist = true;
            break; 
        }
    }
    if (isDraftExist) {
         this.swal.info('Please publish the existing Draft release note before creating a new one.');
        return; 
    }

    this.editingReleaseId = 0;
    this.releaseForm.reset(); 
    this.addedSections = [];  
    const fileInput = document.getElementById('excelInput') as HTMLInputElement;
    if (fileInput) {
        fileInput.value = ''; 
    }
    
    this.releaseForm.patchValue({
        environment: '',
        status: 'Draft',
        releaseType: ''
    });

    this.showPreview = false;
    this.showAddForm = true;
}

saveFinalReleaseNote() {
    if (this.releaseForm.invalid) {
       this.swal.info('Please fill all mandatory Master Information fields.');
      return;
    }
    
    if (this.addedSections.length === 0) {
       this.swal.info('Please add at least one section to the release note.');
      return;
    }

    const payload = {
      ReleaseId: this.editingReleaseId || 0,
      Version: this.releaseForm.value.version,
      ReleaseDate: this.releaseForm.value.releaseDate,
      Environment: this.releaseForm.value.environment,
      ReleaseType: this.releaseForm.value.releaseType,
      Modules: this.releaseForm.value.modules,
      Title: this.releaseForm.value.title,
      Description: this.releaseForm.value.description,
      
      ReleaseDetails: this.addedSections.map((sec, index) => ({
        DetailId: sec.detailId || 0,
        SectionType: sec.sectionType,
        SectionTitle: sec.sectionTitle,
        Description: sec.description,
        Impact: sec.impact,
        SectionPoints: sec.sectionPoints,
        DisplayOrder: index + 1
      }))
    };
    

    this.shipmasterService.saveReleaseNote(payload).subscribe({
      next: (response) => {
         this.swal.success('Release Note Saved Successfully!');
         this.loadReleaseNotes(); 
        this.showAddForm = false; 
        this.addedSections = []; 
        this.releaseForm.reset(); 
      },
      error: (err) => {
        console.error("Error saving release note:", err);
          this.swal.info("Failed to save Release Note. Please check console for details.");
      }
    });
  }

openPreview(releaseId: number) {
    this.shipmasterService.getReleaseNoteById(releaseId).subscribe({
      next: (res) => {
        
        if (res.isSuccess) {
          this.selectedPreviewData = res.data;
          this.showPreview = true;
        }
      },
      error: (err) => console.error("Error fetching preview", err)
    });
  }

getBadgeClass(type: string): string {
  switch (type) {
    case 'Feature': return 'bg-success  border-success';
    case 'Improvement': return 'bg-primary  border-primary';
    case 'Bug Fix': return 'bg-danger r border-danger';
    default: return 'bg-secondary  border-secondary';
  }
}

publishRelease(releaseId: number) {
  Swal.fire({
    title: 'Confirm Publish?',
    html: `Are you sure you want to publish this release note?`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Yes',
    cancelButtonText: 'No',
    confirmButtonColor: '#0d6efd' 
  }).then((result: any) => {
    if (result.value) {
      this.shipmasterService.publishReleaseNote(releaseId).subscribe({
        next: (response) => {
          if (response.isSuccess) {
            this.swal.success("Release Note Published Successfully!");
            this.loadReleaseNotes(); 
          } else {
            this.swal.info(response.message || "Failed to publish release note.");
          }
        },
        error: (err) => {
          console.error("Error publishing release note:", err);
          this.swal.info("An error occurred while publishing.");
        }
      });
    }
  });
}

openEditForm(releaseId: number) {
  this.shipmasterService.getReleaseNoteById(releaseId).subscribe({
    next: (res) => {
      if (res.isSuccess) {
        const data = res.data;
        this.editingReleaseId = data.releaseId;
        const formattedDate = this.formatDateLocal(data.releaseDate);

        this.releaseForm.patchValue({
            version: data.version,
            releaseDate: formattedDate,
            environment: data.environment,
            releaseType: data.releaseType,
            status: data.status,
            modules: data.modules,
            title: data.title,
            description: data.description
        });

        this.addedSections = data.details.map((d: any) => ({
            detailId: d.detailId, 
            sectionType: d.sectionType,
            sectionTitle: d.sectionTitle,
            description: d.description,
            impact: d.impact,
            sectionPoints: d.sectionPoints
        }));

        this.showPreview = false;
        this.showAddForm = true; 
      }
    },
    error: (err) => console.error("Error fetching release note for edit", err)
  });
}

exportToPDF(releaseId: number, versionName: string) {
  this.shipmasterService.exportPdf(releaseId).subscribe({
    next: (blob: Blob) => {
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `Release_${versionName}.pdf`; 
      anchor.click();
      
      window.URL.revokeObjectURL(url);
    },
    error: (err) => {
      console.error("Error downloading PDF:", err);
      this.swal.info("Failed to download PDF.");
    }
  });
}

uploadExcel(event: any) {
  const file: File = event.target.files[0];
  
  if (file) {
    const formData = new FormData();
    formData.append('file', file, file.name);

    this.shipmasterService.importExcelPreview(formData).subscribe({
      next: (res: any) => {
        if (res.isSuccess && res.data) {
          
          this.releaseForm.patchValue({
            version: res.data.master.version,
            releaseDate: res.data.master.releaseDate,
            environment: res.data.master.environment,
            releaseType: res.data.master.releaseType,
            title: res.data.master.title,
            modules: res.data.master.modules,
            description: res.data.master.description
          });

          this.addedSections = res.data.sections;

          this.swal.success("Excel data loaded! Please review and click Save.");
        } else {
          this.swal.info(res.message || "Failed to parse Excel.");
        }
        
        event.target.value = ''; 
      },
      error: (err) => {
        console.error("Excel Upload Error:", err);
        this.swal.info("Error reading Excel file.");
        event.target.value = '';
      }
    });
  }
}
formatDateLocal(date: Date | string): string {
  const d = new Date(date);
  if (isNaN(d.getTime())) return ''; 

  let month = '' + (d.getMonth() + 1);
  let day = '' + d.getDate(); 
  const year = d.getFullYear();

  if (month.length < 2) month = '0' + month;
  if (day.length < 2) day = '0' + day;

  return [year, month, day].join('-'); 
}

applyFilters() {
  this.filteredReleaseNotes = this.allReleaseNotes.filter(note => {
    
    const searchMatch = !this.searchTerm || 
          (note.title && note.title.toLowerCase().includes(this.searchTerm.toLowerCase())) || 
          (note.version && note.version.toLowerCase().includes(this.searchTerm.toLowerCase()));

    const yearMatch = this.selectedYear === 'All Years' || 
      (note.releaseDate && String(note.releaseDate).substring(0, 4) === this.selectedYear);

    const typeMatch = this.selectedType === 'All Types' || 
          (note.releaseType && note.releaseType.toLowerCase().includes(this.selectedType.toLowerCase()));

    const moduleMatch = this.selectedModule === 'All Modules' || 
          (note.modules && note.modules.toLowerCase().includes(this.selectedModule.toLowerCase()));

    return searchMatch && yearMatch && typeMatch && moduleMatch;
  });
  this.groupNotesByYear(this.filteredReleaseNotes);
}

clearFilters() {
  this.searchTerm = '';
  this.selectedYear = 'All Years';
  this.selectedType = 'All Types';
  this.selectedModule = 'All Modules';
  
  this.filteredReleaseNotes = [...this.allReleaseNotes];
  this.groupNotesByYear(this.filteredReleaseNotes);
}

}
