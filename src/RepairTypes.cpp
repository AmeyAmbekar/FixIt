#include "RepairTypes.h"
#include <iostream>

using namespace std;


// =====================================================
// PLUMBING REPAIR
// =====================================================

PlumbingRepair::PlumbingRepair(string p, string d, int time)
    : Repair(p, "Plumbing", d, time)
{
}


void PlumbingRepair::diagnose()
{
    string problem = getProblem();

    if (problem == "Leaking Tap")
    {
        cout << "Possible Cause: Damaged or loose washer." << endl;
    }
    else if (problem == "Blocked Drain")
    {
        cout << "Possible Cause: Dirt, hair or debris blocking the drain."
             << endl;
    }
    else if (problem == "Low Water Pressure")
    {
        cout << "Possible Cause: Blocked pipe or partially closed valve."
             << endl;
    }
    else
    {
        cout << "Possible plumbing issue detected." << endl;
    }
}


void PlumbingRepair::showTools()
{
    cout << "- Adjustable wrench" << endl;
    cout << "- Screwdriver" << endl;
    cout << "- Plunger" << endl;
}


void PlumbingRepair::showSteps()
{
    string problem = getProblem();

    if (problem == "Leaking Tap")
    {
        cout << "1. Turn off the water supply." << endl;
        cout << "2. Open the tap and remove the handle." << endl;
        cout << "3. Check the washer." << endl;
        cout << "4. Replace the damaged washer." << endl;
        cout << "5. Test the tap." << endl;
    }

    else if (problem == "Blocked Drain")
    {
        cout << "1. Remove visible debris." << endl;
        cout << "2. Use a plunger." << endl;
        cout << "3. Flush the drain with water." << endl;
        cout << "4. Check whether the blockage is cleared." << endl;
    }

    else if (problem == "Low Water Pressure")
    {
        cout << "1. Check the main water valve." << endl;
        cout << "2. Check for visible leaks." << endl;
        cout << "3. Check the tap aerator." << endl;
        cout << "4. Clean any blockage." << endl;
    }
}


// =====================================================
// ELECTRICAL REPAIR
// =====================================================

ElectricalRepair::ElectricalRepair(string p, string d, int time)
    : Repair(p, "Electrical", d, time)
{
}


void ElectricalRepair::diagnose()
{
    string problem = getProblem();

    if (problem == "Light Not Working")
    {
        cout << "Possible Cause: Faulty bulb or electrical connection."
             << endl;
    }
    else if (problem == "Fan Not Working")
    {
        cout << "Possible Cause: Faulty switch, capacitor or power connection."
             << endl;
    }
    else if (problem == "Switch Not Working")
    {
        cout << "Possible Cause: Damaged switch or loose wiring."
             << endl;
    }
    else
    {
        cout << "Possible electrical issue detected." << endl;
    }
}


void ElectricalRepair::showTools()
{
    cout << "- Screwdriver" << endl;
    cout << "- Electrical tester" << endl;
    cout << "- Insulated pliers" << endl;
}


void ElectricalRepair::showSteps()
{
    string problem = getProblem();

    if (problem == "Light Not Working")
    {
        cout << "1. Turn off the power." << endl;
        cout << "2. Check the bulb." << endl;
        cout << "3. Check the switch." << endl;
        cout << "4. Check the electrical connection." << endl;
    }

    else if (problem == "Fan Not Working")
    {
        cout << "1. Turn off the power." << endl;
        cout << "2. Check the switch." << endl;
        cout << "3. Check the power connection." << endl;
        cout << "4. Check the capacitor." << endl;
        cout << "5. Contact a qualified electrician if required." << endl;
    }

    else if (problem == "Switch Not Working")
    {
        cout << "1. Turn off the main power." << endl;
        cout << "2. Check for loose connections." << endl;
        cout << "3. Replace the switch if necessary." << endl;
    }
}


// =====================================================
// FURNITURE REPAIR
// =====================================================

FurnitureRepair::FurnitureRepair(string p, string d, int time)
    : Repair(p, "Furniture", d, time)
{
}


void FurnitureRepair::diagnose()
{
    string problem = getProblem();

    if (problem == "Squeaky Door")
    {
        cout << "Possible Cause: Dry or rusty door hinges." << endl;
    }
    else if (problem == "Loose Chair")
    {
        cout << "Possible Cause: Loose screws or joints." << endl;
    }
    else if (problem == "Stuck Drawer")
    {
        cout << "Possible Cause: Misalignment or friction in drawer rails."
             << endl;
    }
    else
    {
        cout << "Possible furniture issue detected." << endl;
    }
}


void FurnitureRepair::showTools()
{
    cout << "- Screwdriver" << endl;
    cout << "- Lubricant" << endl;
    cout << "- Allen key" << endl;
}


void FurnitureRepair::showSteps()
{
    string problem = getProblem();

    if (problem == "Squeaky Door")
    {
        cout << "1. Locate the noisy hinge." << endl;
        cout << "2. Apply suitable lubricant." << endl;
        cout << "3. Open and close the door several times." << endl;
    }

    else if (problem == "Loose Chair")
    {
        cout << "1. Identify loose screws or joints." << endl;
        cout << "2. Tighten the screws." << endl;
        cout << "3. Check the chair stability." << endl;
    }

    else if (problem == "Stuck Drawer")
    {
        cout << "1. Remove the drawer carefully." << endl;
        cout << "2. Check the rails." << endl;
        cout << "3. Clean and lubricate the rails." << endl;
        cout << "4. Reinsert the drawer." << endl;
    }
}