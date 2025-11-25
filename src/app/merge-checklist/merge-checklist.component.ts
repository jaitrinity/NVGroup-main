import { Component, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { LayoutComponent } from '../layout/layout.component';
import { Constant } from '../shared/constant/Contant';
import { CommonFunction } from '../shared/service/CommonFunction';
import { SharedService } from '../shared/service/SharedService';
import { TrasanctionHdrTableSetting } from '../shared/tableSettings/TrasanctionHdrTableSetting';
import { MapsAPILoader, AgmMap,} from '@agm/core';
declare const google: any;
declare var $: any;
import * as am4core from '@amcharts/amcharts4/core';
import * as am4charts from '@amcharts/amcharts4/charts';
import am4themes_animated from '@amcharts/amcharts4/themes/animated';
// import am4themes_material from "@amcharts/amcharts4/themes/material";

@Component({
  selector: 'app-merge-checklist',
  templateUrl: './merge-checklist.component.html',
  styleUrls: ['./merge-checklist.component.scss', './merge-checklist.component.css']
})

export class MergeChecklistComponent implements OnInit, AfterViewInit {

  filterStartDate = "";
  filterEndDate = "";
  categoryName = "";
  subCategoryName = "";
  menuId = "";
  allEmployeeList: any = [];
  transactionHdrList = [];
  mapList = [];
  mapList2:any = [];
  loc = [];
  filterEmployeeName = "";
  subcategoryList = [];
  selectedSubcategoryList = [];
  blankTableSettings: any = {};
  newSetting = TrasanctionHdrTableSetting.setting;
  transactionHdrSettings;
  multiSelectdropdownSettings = {};
  singleSelectdropdownSettings = {};
  empLocMappingList = [];
  visitList = [];
  registerEmp: any[] = [];
  visitEmp: any[] = [];
  nonVisitEmp = [];
  loginEmpId: any = "";
  loginEmpRole: any = "";
  loginEmpState: any = "";
  tenentId: any = "";
  button = "";
  color1 = "";
  color2 = "";
  columnKeyArr = [];
  columnTitleArr = [];
  employeeList: any[] = [];
  selectedEmployeeList: any = [];
  selectedEmployee: any[] = [];
  employeeName: string = '';
  filterDate: string = '';
  selectedState: string = '';
  selectedStateList: any = [];
  stateList = [];
  selectedEmpId: string = '';
  totalDistance: string = "0";
  visitCount: string = "0";

  @ViewChild('agmMap', { static: false }) agmMap: AgmMap;
  multiSelectSettings: { singleSelection: boolean; idField: string; textField: string; selectAllText: string; unSelectAllText: string; itemsShowLimit: number; allowSearchFilter: boolean; };

  constructor(private route: ActivatedRoute, private router: Router,
    private sharedService: SharedService, private layoutComponent: LayoutComponent,
    private toastr: ToastrService, private mapsApiLoader: MapsAPILoader,
    public dialog: MatDialog) {
    this.loginEmpId = localStorage.getItem("empId");
    this.loginEmpRole = localStorage.getItem("empRoleId");
    this.loginEmpState = localStorage.getItem("state");
    this.tenentId = localStorage.getItem("tenentId");
    this.button = localStorage.getItem("button");
    this.color1 = localStorage.getItem("color1");
    this.color2 = localStorage.getItem("color2");
  }

  ngOnInit(): void {
    this.multiSelectdropdownSettings = {
      singleSelection: false,
      idField: 'paramCode',
      textField: 'paramDesc',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };
    this.multiSelectSettings = {
      singleSelection: false,
      idField: 'empId',
      textField: 'employeeName',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true
    };
    this.singleSelectdropdownSettings = {
      singleSelection: true,
      idField: 'paramCode',
      textField: 'paramDesc',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 1,
      allowSearchFilter: true,
      closeDropDownOnSelection: true
    };

    setTimeout(() => {
      $("ng2-smart-table thead, .myTable thead").css('background-color', this.color1);
    }, 100);

    this.route.paramMap.subscribe(params => {
      this.newSetting.columns = Object.assign({}, this.blankTableSettings);
      this.subcategoryList = [];
      this.selectedSubcategoryList = [];
      this.employeeList = [];
      this.selectedEmployeeList = [];
      this.filterStartDate = "";
      this.filterEndDate = "";
      this.transactionHdrList = [];
      this.mapList = [];
      this.menuId = params.get('menuId');
      this.categoryName = localStorage.getItem(this.menuId);
      this.layoutComponent.setPageTitle(this.categoryName);
      this.getDynamicColumn();
      this.getCategorySubcategoryByRole();
      this.mapsApiLoader.load().then(() => {
      // Additional initialization after API is loaded
      // You may want to initialize the map here if needed
    })

      this.getMenuTrasactions(this.actionType);
      this.getEmployeeList();
      this.getStateList();
      this.setupAmChart();
    });

  }

  ngAfterViewInit(): void {

  //   setTimeout(() => {
  //   this.setupAmChart();
  // }, 100);
}



  onSelectOrDeselectSubcategory(item: any) {
    this.createCaptionList();
  }

  onSelectAllOrDeselectAllSubcategory(item: any) {
    this.selectedSubcategoryList = item;
  }

  createCaptionList() {
    let subCatName = CommonFunction.createCommaSeprateByParamDesc(this.selectedSubcategoryList);
    this.subCategoryName = subCatName;
  }

  onSelectOrDeselectStateList(item: any) {
    this.updateEmployeesList();
  }

  onSelectAllOrDeselectAllStateList(item: any) {
    this.updateEmployeesList();
  }

  onSelectOrDeselectEmployeeList(item: any) {
    this.updateChartData();
    this.getMenuTrasactions(0);
  }

  onSelectAllOrDeselectAllEmployeeList(item: any) {
    this.updateChartData();
    this.getMenuTrasactions(0);
  }

  updateChartData() {
    if (this.selectedEmployeeList.length > 0) {
      this.nonVisitEmp = this.nonVisitEmp.filter((item) =>
        this.selectedEmployeeList.some((selectedItem) =>
          selectedItem.employeeName.trim().toLowerCase() === item.employeeName.trim().toLowerCase()
        )
      );
    }
  }



  getDynamicColumn() {
    let dynCol = [];
    this.columnKeyArr = [];
    this.columnTitleArr = [];
    let jsonData = {
      loginEmpId: this.loginEmpId,
      loginEmpRole: this.loginEmpRole,
      tenentId: this.tenentId,
      menuId: this.menuId
    }
    this.sharedService.getAllListBySelectType(jsonData, "dynamicColumn")
      .subscribe((response) => {
        dynCol = response.dynamicColumn;
        if (dynCol.length == 0) {
          dynCol = [
            { columnKey: "transactionId", columnTitle: "Activity Id", columnWidth: "85px" },
            { columnKey: "fillingBy", columnTitle: "Employee Name", columnWidth: "85px" },
            { columnKey: "dateTime", columnTitle: "Date", columnWidth: "85px" },
          ];
        }

        for (let i = 0; i < dynCol.length; i++) {
          this.newSetting.columns[dynCol[i].columnKey] = { title: dynCol[i].columnTitle, width: dynCol[i].columnWidth };
          this.columnKeyArr.push(dynCol[i].columnKey);
          this.columnTitleArr.push(dynCol[i].columnTitle);
        }
        this.transactionHdrSettings = Object.assign({}, this.newSetting);
      },
        (error) => {
          // this.toastr.warning(Constant.returnServerErrorMessage("getDynamicColumn"), "Alert !", { timeOut: Constant.TOSTER_FADEOUT_TIME });
        });
  }

  actionType: any = 0;
  getCategorySubcategoryByRole() {
    let jsonData = {
      tenentId: this.tenentId,
      menuId: this.menuId
    }
    this.layoutComponent.ShowLoading = true;
    this.sharedService.getCategorySubcategoryByRole(jsonData)
      .subscribe((response) => {
        this.subcategoryList = response.wrappedList;
        this.layoutComponent.ShowLoading = false;
        this.getMenuTrasactions(this.actionType);
        this.getEmpLocMappingList();

      },
        (error) => {
          this.toastr.warning(Constant.returnServerErrorMessage("getCategorySubcategoryByRole"), "Alert !", { timeOut: Constant.TOSTER_FADEOUT_TIME });
          this.layoutComponent.ShowLoading = false;
        });

      this.selectedState = "None";
  }


  getEmpLocMappingList(){
    this.allEmployeeList = [];
    let jsonData = {
      loginEmpId : this.loginEmpId,
      loginEmpRole : this.loginEmpRole,
      tenentId : this.tenentId,
    }
    this.layoutComponent.ShowLoading = true;
    this.sharedService.getAllListBySelectType(jsonData,"employee")
    .subscribe((response) =>{
      this.allEmployeeList = response.employeeList;
      this.layoutComponent.ShowLoading = false;

    },
    (error)=>{
      this.toastr.warning(Constant.returnServerErrorMessage("getAllEmployeeList"),"Alert !",{timeOut : Constant.TOSTER_FADEOUT_TIME});
      this.layoutComponent.ShowLoading = false;
    });

    let jsonData1 = {
      loginEmpId : this.loginEmpId,
      loginEmpRole : this.loginEmpRole,
      tenentId : this.tenentId
    }
    this.sharedService.getAllListBySelectType(jsonData1,"EmpLocMapping")
    .subscribe((response) =>{
      this.empLocMappingList = response.empLocMappingList;
        // console.log("EMPLOC",this.empLocMappingList);


     // Count occurrences of each employee in empLocMappingList
        const employeeCountMap = new Map();

        this.empLocMappingList.forEach((emp) => {
          const employeeId = emp.empId;
          const employeeName = emp.empName;

          if (employeeCountMap.has(employeeId)) {
            // Update the count for the existing employeeId
            employeeCountMap.set(employeeId, employeeCountMap.get(employeeId) + 1);
          } else {
            // Initialize the count for a new employeeId
            employeeCountMap.set(employeeId, 1);
          }
        });

        this.registerEmp = Array.from(employeeCountMap.entries()).map(([employeeId, count]) => {
          const isActiveEmployee = this.loginEmpRole === "1" ? this.allEmployeeList.some(emp => emp.empId === employeeId && emp.active === "1") : this.allEmployeeList.some(emp => emp.empId === employeeId && emp.active === "1" && (emp.rmId === this.loginEmpId || emp.empId === this.loginEmpId));
          // console.log(employeeId, isActiveEmployee);
          if (isActiveEmployee) {
            return {
              employeeId,
              employeeName: this.empLocMappingList.find(emp => emp.empId === employeeId).empName,
              count
            };
          } else {
            return null;
          }
        })
        .filter(employee => employee !== null);

        // console.log(this.registerEmp);
    },
    (error)=>{
    });
  }


  getMenuTrasactions(type: any) {
    this.actionType = type;
    let subCatMenuIds = "";
    if (this.selectedSubcategoryList.length == 0) {
      subCatMenuIds = CommonFunction.createCommaSeprate(this.subcategoryList);
    }
    else {
      subCatMenuIds = CommonFunction.createCommaSeprate(this.selectedSubcategoryList);
    }

    this.transactionHdrList = [];
    this.mapList = [];
    this.layoutComponent.ShowLoading = true;
    let json = {
      loginEmpId: this.loginEmpId,
      loginEmpRole: this.loginEmpRole,
      loginEmpState: this.loginEmpState,
      tenentId: this.tenentId,
      menuId: this.menuId,
      subCatMenuId: subCatMenuIds,
      filterStartDate : this.filterStartDate,
      filterEndDate : this.filterEndDate,
      filterDate: this.filterDate, // Use the single date filter
      level: 2
    };
    this.sharedService.getMenuTrasactions(json)
      .subscribe((response) => {
        // console.log("response",response);
        this.transactionHdrList = response.wrappedList.map(item => ({
          ...item,
          fillingBy: item.fillingBy,
          dateTime: item.dateTime
        }));
      this.getEmployeeList();
      this.getStateList();


        if (this.transactionHdrList.length == 0) {
          // this.toastr.info("No record found", "Alert !", { timeOut: Constant.TOSTER_FADEOUT_TIME });
        }
        this.layoutComponent.ShowLoading = false;
      },
        (error) => {
          // this.toastr.warning(Constant.returnServerErrorMessage("getMenuTrasactions"), "Alert !", { timeOut: Constant.TOSTER_FADEOUT_TIME });
          this.layoutComponent.ShowLoading = false;
        });

    this.sharedService.getVisitTransections(json)
      .subscribe((response) => {
        this.visitList = response.wrappedList.map(item => ({
          ...item,
          fillingBy: item.fillingBy,
          dateTime: item.dateTime
        }));
      this.getEmployeeList();

        if (this.transactionHdrList.length == 0) {
          // this.toastr.info("No record found", "Alert !", { timeOut: Constant.TOSTER_FADEOUT_TIME });
        }
        this.layoutComponent.ShowLoading = false;

        const employeeVisit = new Map();
          const uniqueSiteNames = new Set();
          this.visitList.forEach((emp) => {
            const employeeName = emp.fillingBy;
            const siteName = emp.siteName;

            // Check if siteName is not already counted for the employee
            if (!uniqueSiteNames.has(`${employeeName}-${siteName}`)) {
              if (employeeVisit.has(employeeName)) {
                employeeVisit.set(employeeName, employeeVisit.get(employeeName) + 1);
              } else {
                employeeVisit.set(employeeName, 1);
              }

              // Mark the siteName as counted for the employee
              uniqueSiteNames.add(`${employeeName}-${siteName}`);
            }
          });

          // Create visitEmp array with employee name and count
          this.visitEmp = Array.from(employeeVisit.entries()).map(([employeeName, count]) => ({
            employeeName,
            count
          }));

      this.nonVisitEmp = this.registerEmp.map((registerEmpItem) => {
        if (registerEmpItem.employeeName !== this.selectedEmployee) {
          const visitEmpItem = this.visitEmp.find((item) => item.employeeName === registerEmpItem.employeeName);
          const nonVisitCount = visitEmpItem ? registerEmpItem.count - visitEmpItem.count : registerEmpItem.count;
          const visitCount= visitEmpItem ? visitEmpItem.count : 0;
          // const state =

          return {
            employeeName: registerEmpItem.employeeName,
            nonVisitCount: nonVisitCount,
            visitCount: visitCount
          };

        }
      }).filter(Boolean);
      // console.log("NON",this.nonVisitEmp, this.registerEmp);
      this.nonVisitEmp.sort((a, b) => a.employeeName.localeCompare(b.employeeName));
      this.updateChartData();
      this.setupAmChart();
      },
        (error) => {
          // this.toastr.warning(Constant.returnServerErrorMessage("getMenuTrasactions"), "Alert !", { timeOut: Constant.TOSTER_FADEOUT_TIME });
          this.layoutComponent.ShowLoading = false;
        });
  }


  transactionDetList = [];
  verifyDetList = [];
  approveDetList = [];
  viewVerifiedDate: any = "";
  viewVerifiedBy: any = "";
  viewApprovedDate: any = "";
  viewApprovedBy: any = "";
  transactionId: any = "";
  viewMenuId: any = "";

  viewDetails(event) {
    this.transactionDetList = [];
    this.verifyDetList = [];
    this.approveDetList = [];
    this.transactionId = event.data.transactionId;
    this.viewMenuId = event.data.menuId;
    let verifierTId = event.data.verifierTId;
    let approvedTId = event.data.approvedTId;
    this.viewVerifiedDate = event.data.verifiedDate;
    this.viewVerifiedBy = event.data.verifiedBy;
    this.viewApprovedDate = event.data.approvedDate;
    this.viewApprovedBy = event.data.approvedBy;
    let jsonData = {
      loginEmpId: this.loginEmpId,
      menuId: this.viewMenuId,
      transactionId: this.transactionId,
      verifierTId: verifierTId,
      approvedTId: approvedTId,
    }
    this.layoutComponent.ShowLoading = true;
    this.sharedService.getMenuTrasactionsDet(jsonData)
      .subscribe((response) => {
        this.transactionDetList = response.wrappedList[0].transactionDetList;
        this.verifyDetList = response.wrappedList[0].verifyDetList;
        this.approveDetList = response.wrappedList[0].approveDetList;

        $("#viewDetailsModal").modal({
          backdrop: 'static',
          keyboard: false
        });
        setTimeout(() => {
          $("ng2-smart-table thead, .myTable thead").css('background-color', this.color1);
        }, 100);
        this.layoutComponent.ShowLoading = false;
      },
        (error) => {
          this.toastr.warning(Constant.returnServerErrorMessage("transactionDetList"), "Alert !", { timeOut: Constant.TOSTER_FADEOUT_TIME });
          this.layoutComponent.ShowLoading = false;
        });
  }

  setupAmChart() {
      am4core.useTheme(am4themes_animated);
      // Create chart instance
      const chart = am4core.create('chart-container', am4charts.XYChart);
      chart.hiddenState.properties.opacity = 0;
      // console.log("NonVisit",this.nonVisitEmp);
      // Add data
      const chartData = this.nonVisitEmp.map(item => ({
          category: `${item.employeeName} (${item.nonVisitCount + item.visitCount})`,
          value1: item.nonVisitCount,
          value2: item.visitCount,
      }));

      chart.data = chartData;
      if(chart.logo){
          chart.logo.disabled = true;
        }

      chart.colors.step = 2;
      chart.padding(30, 30, 10, 30);
      chart.legend = new am4charts.Legend();
      chart.legend.position = "right";

      // First Category Axis (for "category")
      var categoryAxis = chart.xAxes.push(new am4charts.CategoryAxis());
      categoryAxis.dataFields.category = "category";
      categoryAxis.renderer.grid.template.location = 0;

      categoryAxis.renderer.labels.template.truncate = true;
      categoryAxis.renderer.labels.template.maxWidth = 120;
      // categoryAxis.renderer.labels.template.rotation = 15;

      var valueAxis = chart.yAxes.push(new am4charts.ValueAxis());
      valueAxis.min = 0;
      valueAxis.max = 100;
      valueAxis.strictMinMax = true;
      valueAxis.calculateTotals = true;
      valueAxis.renderer.minWidth = 100;

      function formatTooltip(value, category) {
          return `{name}: {valueY.totalPercent.formatNumber('#.0')}% (${value}) `;
      }

      var nonVisitColor = am4core.color("#8067dc");
      var visitColor = am4core.color("#67b7dc");

      var series1 = chart.series.push(new am4charts.ColumnSeries());
      series1.columns.template.width = am4core.percent(80);
      series1.columns.template.fill = visitColor;
      series1.columns.template.stroke = visitColor.lighten(-0.1);
      series1.columns.template.tooltipText =
          formatTooltip("{value1}", "{category}"); //('#.00')
      series1.name = "Non-Visit";
      series1.dataFields.categoryX = "category";
      series1.dataFields.valueY = "value1";
      series1.dataFields.valueYShow = "totalPercent";
      series1.dataItems.template.locations.categoryX = 0.5;
      series1.stacked = true;
      series1.tooltip.pointerOrientation = "vertical";

      var bullet1 = series1.bullets.push(new am4charts.LabelBullet());
      bullet1.label.fill = am4core.color("#ffffff");
      bullet1.locationY = 0.5;

      var series2 = chart.series.push(new am4charts.ColumnSeries());
      series2.columns.template.width = am4core.percent(80);
      series2.columns.template.fill = nonVisitColor;
      series2.columns.template.stroke = nonVisitColor.lighten(-0.1);
      series2.columns.template.tooltipText =
          formatTooltip("{value2}", "{category}");
      series2.name = "Visit";
      series2.dataFields.categoryX = "category";
      series2.dataFields.valueY = "value2";
      series2.dataFields.valueYShow = "totalPercent";
      series2.dataItems.template.locations.categoryX = 0.5;
      series2.stacked = true;
      series2.tooltip.pointerOrientation = "vertical";

      var bullet2 = series2.bullets.push(new am4charts.LabelBullet());
      bullet2.locationY = 0.5;
      bullet2.label.fill = am4core.color("#ffffff");

      chart.cursor = new am4charts.XYCursor();

      chart.scrollbarX = new am4core.Scrollbar();
      chart.scrollbarX.background.fill = am4core.color("#000000");
      chart.scrollbarX.startGrip.background.fill = am4core.color("#d7ac65");
      chart.scrollbarX.endGrip.background.fill = am4core.color("#d7ac65");
      chart.scrollbarX.thumb.background.fill = am4core.color("#80705c");
  }

  exportData() {
    if (this.transactionHdrList.length != 0) {
      let fileName = this.categoryName;
      if (this.subCategoryName != "") fileName = this.subCategoryName;
      CommonFunction.downloadFile(this.transactionHdrList,
        fileName + '_Report.csv',
        this.columnKeyArr,
        this.columnTitleArr)
    }
    else {
      alert("No data for export");
    }
  }

  openMedia(v) {
    window.open(v);
  }

  generateDetPDF() {
    this.sharedService.readyAnyFile("test.css").subscribe(data => {
      var divContents = $("#content").html();
      var printWindow = window.open('', '', 'height=400,width=800');
      printWindow.document.write('<html><head><title>' + this.categoryName + ' - ' + this.transactionId + '</title>');
      printWindow.document.write("<style>" + data.text() + "</style>");
      printWindow.document.write('</head><body>');
      printWindow.document.write(divContents);
      printWindow.document.write('</body></html>');
      printWindow.document.close();
      printWindow.print();
    })
  }

  closeModal() {
    $("#viewDetailsModal").modal("hide");
  }

  getEmployeeList() {
    this.employeeList = [...new Set(this.registerEmp.map((item) => ({ empId: item.employeeId, employeeName: item.employeeName })))];
    const uniqueEmployeeList = this.empLocMappingList.reduce((acc, curr) => {
      if (!acc.some((item) => item.empId === curr.empId)) {
        acc.push({ empId: curr.empId, employeeName: curr.empName });
      }
      return acc;
    }, []);
    // console.log(this.registerEmp);

    this.employeeList = this.registerEmp.map((item) => ({ empId: item.employeeId, employeeName: item.employeeName }));
    this.employeeList.sort((a, b) => a.employeeName.localeCompare(b.employeeName));
    // console.log("emp",this.employeeList);
  }

  getStateList() {
    this.stateList = [...new Set(this.empLocMappingList.map((item) => item.state))]
      .filter(state => state.trim() !== ''); // Remove empty values
    this.stateList.sort();
    // console.log("StateList", this.stateList);
  }


  onSelectState() {
    this.updateEmployeeList();
  }

  updateEmployeesList() {

    const filteredTransactionList = this.transactionHdrList
      .filter(item => !this.selectedStateList.length || this.selectedStateList.includes(item.fillingByState));

    const uniqueEmployeeList = [...new Set(filteredTransactionList.map((item) => ({ empId: item.fillingByEmpId, employeeName: item.fillingBy })))];

    this.employeeList = uniqueEmployeeList.reduce((acc, curr) => {
      if (!acc.some((item) => item.empId === curr.empId)) {
        acc.push({ empId: curr.empId, employeeName: curr.employeeName });
      }
      return acc;
    }, []);

    this.employeeList.sort((a, b) => a.employeeName.localeCompare(b.employeeName));
    this.selectedEmployee = [];
  }



  updateEmployeeList() {
    this.employeeList = this.transactionHdrList
      .filter(item => !this.selectedState || item.fillingByState === this.selectedState)
      .map(item => ({ empId: item.fillingByEmpId, employeeName: item.fillingBy }));

    // Remove duplicate employees based on empId
    this.employeeList = [...new Set(this.employeeList.map(employee => employee.empId))]
      .map(empId => this.employeeList.find(employee => employee.empId === empId));

    // Sort employeeList
    this.employeeList.sort();

    // Reset selected employee
    this.selectedEmployee = [];
}


   onSelectEmployee() {
    this.updateMapList();
  }

  updateMapList() {
    if (this.selectedEmployee && this.selectedEmployee.length > 0 && this.filterDate) {

      let jsonData = {
        empId: this.selectedEmployee,
        visitDate: this.filterDate,
      }
      this.sharedService.getEmpDistance(jsonData)
        .subscribe((response) => {
          this.mapList = response.visitList;
          this.totalDistance = response.travelDistance;
          this.visitCount = response.visitCount;

          if(this.mapList.length === 0){
            this.toastr.info("No record found", "Alert !", { timeOut: Constant.TOSTER_FADEOUT_TIME });
          }

          this.loc = this.mapList.map((item, index, array) => {
            const nextIndex = (index + 1);

            if (item.LatLong && array[nextIndex]?.LatLong) {

              let markerOptions;

              if (item.RowType === "Attendance") {
                  // Marker options for attendance rowtype
                  markerOptions = {
                    origin: {
                      icon: {
                        url: "https://img.icons8.com/external-flatart-icons-lineal-color-flatarticons/64/external-location-real-estate-flatart-icons-lineal-color-flatarticons.png",
                        scaledSize: {
                          height: 50,
                          width: 40,
                        },
                      },
                      opacity: 1,
                      infoWindow: `<h3>Start</h3><h4>${item.Visit_Date_Time}</h4>`, //<h4>Distance Covered - ${item.Distance_KM}</h4>
                      // label: {
                      //   text: (index).toString(), // Add label as the index (1-based)
                      //   fontWeight: 'bold',
                      //   color: 'white',
                      // },
                      // <h2>${item.fillingBy}</h2>
                    },
                    destination: {
                      // icon: {
                      //   url: "",
                      //   scaledSize: {
                      //     height: 50,
                      //     width: 40,
                      //   },
                      // },
                      infoWindow: `<h3>${array[index + 1].Site_Name}</h3><h4>${array[index + 1].Visit_Date_Time}</h4>`,
                      label: {
                        text: array[index + 1].VisitCount ? (array[index + 1].VisitCount).toString() : 0,
                        fontWeight: 'bold',
                        color: 'white',
                      },
                      // <h2>${item.fillingBy}</h2>
                    },
                  };
              }
              else if(array[index+1].RowType === "Attendance") {
                  // Marker options for attendance rowtype
                  markerOptions = {
                    origin: {
                      // icon: {
                      //   url: "",
                      //   scaledSize: {
                      //     height: 50,
                      //     width: 40,
                      //   },
                      // },
                      // opacity: 1,
                      infoWindow: `<h3>${item.Site_Name}</h3><h4>${item.Visit_Date_Time}</h4>`, //<h4>Distance Covered - ${item.Distance_KM}</h4>
                      label: {
                        text: (item.VisitCount).toString(), // Add label as the index (1-based)
                        fontWeight: 'bold',
                        color: 'white',
                      },
                      // <h2>${item.fillingBy}</h2>
                    },
                    destination: {
                      icon: {
                        url: "https://img.icons8.com/glyph-neue/64/finish-flag.png",
                        scaledSize: {
                          height: 50,
                          width: 40,
                        },
                      },
                      Opacity: 1,
                      infoWindow: `<h3>End</h3><h4>${array[index + 1].Visit_Date_Time}</h4>`,
                      // label: {
                      //   text: (index + 1).toString(),
                      //   fontWeight: 'bold',
                      //   color: 'white',
                      // },
                      // <h2>${item.fillingBy}</h2>
                    },
                  };
              }
               else {
                  // Marker options for other rowtypes
                  markerOptions = {
                    origin: {
                      // icon: {
                      //   url: "",
                      //   scaledSize: {
                      //     height: 50,
                      //     width: 40,
                      //   },
                      // },
                      // opacity: 1,
                      infoWindow: `<h3>${item.Site_Name}</h3><h4>${item.Visit_Date_Time}</h4>`, //<h4>Distance Covered - ${item.Distance_KM}</h4>
                      label: {
                        text: (item.VisitCount).toString(),
                        fontWeight: 'bold',
                        color: 'white',
                      },
                    },
                    destination: {
                      // icon: {
                      //   url: "",
                      //   scaledSize: {
                      //     height: 50,
                      //     width: 40,
                      //   },
                      // },
                      // opacity: 1,
                      infoWindow: `<h3>${array[index + 1].Site_Name}</h3><h4>${array[index + 1].Visit_Date_Time}</h4>`,
                      label: {
                        text: (array[index + 1].VisitCount).toString(),
                        fontWeight: 'bold',
                        color: 'white',
                      },
                    },
                  };
              }

              let originLat = parseFloat(item.LatLong.split(',')[0]);
              let originLng = parseFloat(item.LatLong.split(',')[1]);

              let destLat = parseFloat(array[nextIndex].LatLong.split(',')[0]);
              let destLng = parseFloat(array[nextIndex].LatLong.split(',')[1]);

              // Check if markers have the same location
              if (originLat === destLat && originLng === destLng) {
                  // Offset the destination slightly
                  destLat += 0.0001;
                  destLng += 0.0001;
              }

              return {
                  origin: {
                      lat: originLat,
                      lng: originLng,
                  },
                  destination: {
                      lat: destLat,
                      lng: destLng,
                  },
                renderOptions: {
                  suppressMarkers: "true",
                  polylineOptions: { strokeColor: '#cc33ff' },
                },
                markerOptions: markerOptions,

              };
            } else {
              return null; // or handle the case where latLong is not defined
            }
          });
      })

      // this.mapList = this.transactionHdrList
      //   .filter(
      //     (item) =>
      //       item.fillingByEmpId === this.selectedEmployee && item.subName === "Visit" &&
      //       (!this.filterDate || item.dateTime.includes(this.filterDate))
      //   )
      //   .sort((a, b) => {
      //     // Sort mapList based on time
      //     const timeA = new Date(a.dateTime).getTime();
      //     const timeB = new Date(b.dateTime).getTime();
      //     return timeA - timeB;
      //   });
    }
  }

  emptyMapList() {
    this.mapList = [];
    this.filterDate = '';
    this.selectedEmployee = [];
    this.selectedState = '';
    this.totalDistance = "0";
    this.visitCount = "0";
    this.loc = [];
  }

  removeChartFilters() {
    this.selectedStateList = [];
    this.selectedEmployeeList = [];
    this.filterStartDate = "";
    this.filterEndDate = "";
    this.getMenuTrasactions(0);
  }



}

