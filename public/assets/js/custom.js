function addTask() {
    var tbody = $("#taskList").children('tbody');
    var table = tbody.length ? tbody : $('#taskList');

    // Create the mail template dropdown
    var mailTemplateDropdown = '<select class="form-control col-md-7" style="padding: 0px 10px;" id="mail_template" name="mail_template[]">';
    mailTemplateDropdown += '<option value="">Select Mail Template</option>';
    for (var key in mailTemplateOptions) {
        mailTemplateDropdown += '<option value="' + key + '">' + mailTemplateOptions[key] + '</option>';
    }
    mailTemplateDropdown += '</select>';

    // Append the new row with all fields including the mail template dropdown
    table.append('<tr>\n\
    <td><x-bladewind::input type="text"  id="task_name" name="task_name[]" label="Task Name" required></td>\
    <td>' + mailTemplateDropdown + '</td>\
    <td>\
    <select class="form-control" style="padding: 0px 10px;" id="assign_to" name="assign_to[]" required>\
            <option value=""> Select Assign to </option>\
            <option value="realtor"> Realtor </option>\
            <option value="buyer_seller"> Buyer/Seller </option>\
            <option value="appraiser"> Appraiser </option>\
            <option value="home_inspector"> Home Inspector </option>\
            <option value="listing_agent"> Listing Agent </option>\
            <option value="title_agent"> Title Agent </option>\
            <option value="lender"> Lender </option>\
        </select>\
    </td>\
    <td>\
    <select class="form-control" style="padding: 0px 10px;" id="due_date" name="due_date[]" required>\
        <option value=""> Select Due </option>\
        <option value="inspection_date"> Inspection Date </option>\
        <option value="critical_date"> Critical Date</option>\
        <option value="contract_date"> Contract Date </option>\
    </select>\
    </td>\
    <td>\
    <a class="btn btn-remove-task" >\
        <i class="mdi mdi mdi-delete" style="font-size:20px"></i>\
    </a>\
    </td>\
    </tr>');
}
