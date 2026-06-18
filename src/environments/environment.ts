// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {   
    production: false,
   

    
  location:'Office',
  vesselId:158,
  vesselname:'Sherlock',
   apiurl: 'https://localhost:44360/api/',
    // url:'http://stgpmsapi.maziksolutions.com/'    
    turl:'https://localhost:44360/api/',
    //apiurl: 'https://stgpmsapi.maziksolutions.com/api/',
    url:'https://localhost:44360/',
   purl:'https://stgpc.maziksolutions.com/',
    aurl:'https://stgac.maziksolutions.com',
    allowedDom:'https://localhost:44360',
    qurl:'https://localhost:44360/',
     workflow:1,
    ReqItems:1,
    DocHeader:1,
  };
  
  /*
   * For easier debugging in development mode, you can import the following file
   * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
   *
   * This import should be commented out in production mode because it will have a negative impact
   * on performance if an error is thrown.
   */
  // import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
  