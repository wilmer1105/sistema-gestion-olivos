/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 83.89, "KoPercent": 16.11};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.36325, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.3364, 500, 1500, "GET /consulta"], "isController": false}, {"data": [0.3901, 500, 1500, "GET /login"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 10000, 1611, 16.11, 10685.589899999992, 0, 124082, 1669.0, 46318.9, 60097.85, 76685.0, 64.8596760907776, 1207.9114034052952, 7.518572922949947], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["GET /consulta", 5000, 811, 16.22, 12857.046800000024, 0, 124082, 2266.0, 52105.500000000015, 63511.249999999956, 77633.12999999984, 32.46184110578015, 577.8342129139696, 3.7979529867328456], "isController": false}, {"data": ["GET /login", 5000, 800, 16.0, 8514.133000000009, 0, 105664, 1389.5, 31610.50000000003, 60060.0, 75798.94, 32.628130669137704, 634.50295580275, 3.7471368815337835], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 1, 0.06207324643078833, 0.01], "isController": false}, {"data": ["Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to sistema-gestion-olivos.vercel.app:443 [sistema-gestion-olivos.vercel.app/216.198.79.195, sistema-gestion-olivos.vercel.app/64.29.17.195] failed: Read timed out", 96, 5.95903165735568, 0.96], "isController": false}, {"data": ["Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: sistema-gestion-olivos.vercel.app", 608, 37.74053382991931, 6.08], "isController": false}, {"data": ["Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to sistema-gestion-olivos.vercel.app:443 [sistema-gestion-olivos.vercel.app/216.198.79.195, sistema-gestion-olivos.vercel.app/64.29.17.195] failed: Connect timed out", 24, 1.48975791433892, 0.24], "isController": false}, {"data": ["Non HTTP response code: java.net.SocketException/Non HTTP response message: La red es inaccesible", 91, 5.648665425201738, 0.91], "isController": false}, {"data": ["Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: sistema-gestion-olivos.vercel.app: Fallo temporal en la resoluci&oacute;n del nombre", 1, 0.06207324643078833, 0.01], "isController": false}, {"data": ["Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 790, 49.037864680322784, 7.9], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 10000, 1611, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 790, "Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: sistema-gestion-olivos.vercel.app", 608, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to sistema-gestion-olivos.vercel.app:443 [sistema-gestion-olivos.vercel.app/216.198.79.195, sistema-gestion-olivos.vercel.app/64.29.17.195] failed: Read timed out", 96, "Non HTTP response code: java.net.SocketException/Non HTTP response message: La red es inaccesible", 91, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to sistema-gestion-olivos.vercel.app:443 [sistema-gestion-olivos.vercel.app/216.198.79.195, sistema-gestion-olivos.vercel.app/64.29.17.195] failed: Connect timed out", 24], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["GET /consulta", 5000, 811, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 389, "Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: sistema-gestion-olivos.vercel.app", 282, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to sistema-gestion-olivos.vercel.app:443 [sistema-gestion-olivos.vercel.app/216.198.79.195, sistema-gestion-olivos.vercel.app/64.29.17.195] failed: Read timed out", 86, "Non HTTP response code: java.net.SocketException/Non HTTP response message: La red es inaccesible", 39, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to sistema-gestion-olivos.vercel.app:443 [sistema-gestion-olivos.vercel.app/216.198.79.195, sistema-gestion-olivos.vercel.app/64.29.17.195] failed: Connect timed out", 15], "isController": false}, {"data": ["GET /login", 5000, 800, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 401, "Non HTTP response code: java.net.UnknownHostException/Non HTTP response message: sistema-gestion-olivos.vercel.app", 326, "Non HTTP response code: java.net.SocketException/Non HTTP response message: La red es inaccesible", 52, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to sistema-gestion-olivos.vercel.app:443 [sistema-gestion-olivos.vercel.app/216.198.79.195, sistema-gestion-olivos.vercel.app/64.29.17.195] failed: Read timed out", 10, "Non HTTP response code: org.apache.http.conn.ConnectTimeoutException/Non HTTP response message: Connect to sistema-gestion-olivos.vercel.app:443 [sistema-gestion-olivos.vercel.app/216.198.79.195, sistema-gestion-olivos.vercel.app/64.29.17.195] failed: Connect timed out", 9], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
